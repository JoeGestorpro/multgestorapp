'use strict';

// Middleware de idempotência HTTP (Core — transporte).
//
// Implementa replay por `Idempotency-Key` (RFC 7231 §8.1.3) para rotas que
// criam recursos. A chave é escopada por `(scope_key, idempotency_key)` — o
// scope (ex.: company_id) isola as chaves por tenant.
//
// Fluxo:
//  1. Sem `Idempotency-Key` → passa direto (next()).
//  2. Chave presente, sem registro → grava no res o handler de captura e passa
//     (next()). O handler de criação registra a chave ANTES do INSERT (arbiter
//     transacional) e, ao final, o middleware captura o snapshot da resposta.
//  3. Chave presente, registro EXISTE:
//     a. request_hash idêntico → REPLAY da resposta capturada (status+body).
//     b. request_hash divergente → 409 (mesma chave, payload diferente).
//
// O snapshot é capturado via hook em `res.json` (status + body) — o replay
// devolve a forma EXATA da resposta original, sem reconstruir.
//
// Segurança/escopo: o scope é derivado pelo ROUTER (que conhece o tenant/slug);
// este middleware recebe `getScopeKey` via factory. Nenhuma regra de negócio
// fica aqui — é transporte reutilizável.

const crypto = require('crypto');
const pool = require('../config/database');

function computeRequestHash(method, path, body) {
  return crypto
    .createHash('sha256')
    .update(`${method}|${path}|${JSON.stringify(body || {})}`)
    .digest('hex');
}

async function findIdempotencyRecord(scopeKey, idempotencyKey) {
  const result = await pool.query(
    `SELECT idempotency_key, request_hash, response_code, response_body
     FROM idempotency_keys
     WHERE scope_key = $1 AND idempotency_key = $2
     LIMIT 1`,
    [scopeKey, idempotencyKey]
  );
  return result.rows[0] || null;
}

// Grava o snapshot APENAS se a chave ainda pertence a ESTA request (request_hash
// bate) e ainda não tem snapshot. No ARBITER, a request que PERDE a corrida
// recebe 409 — mas quem VENCEU vai capturar o 201 depois. Sem este guard, o 409
// do perdedor sobrescreveria o snapshot do vencedor (ON CONFLICT DO UPDATE
// incondicional). O guard impede que o snapshot de quem venceu seja corrompido
// por uma resposta concorrente de quem perdeu.
async function storeIdempotencySnapshot(scopeKey, idempotencyKey, requestHash, responseCode, responseBody) {
  await pool.query(
    `UPDATE idempotency_keys
     SET response_code = $4, response_body = $5::jsonb
     WHERE scope_key = $1
       AND idempotency_key = $2
       AND request_hash = $3
       AND response_code IS NULL`,
    [scopeKey, idempotencyKey, requestHash, responseCode, JSON.stringify(responseBody || {})]
  );
}

function createIdempotencyMiddleware({ getScopeKey, headerName = 'Idempotency-Key' }) {
  if (typeof getScopeKey !== 'function') {
    throw new Error('idempotency.middleware: getScopeKey é obrigatório');
  }

  return async function idempotencyMiddleware(req, res, next) {
    const idempotencyKey = req.headers[headerName.toLowerCase()];

    // 1. Sem chave → pass-through (nenhuma mudança de comportamento).
    if (!idempotencyKey) {
      return next();
    }

    const scopeKey = getScopeKey(req);
    if (!scopeKey) {
      const error = new Error('Não foi possível determinar o escopo da chave de idempotência');
      error.statusCode = 500;
      return next(error);
    }

    const requestHash = computeRequestHash(req.method, req.originalUrl || req.url, req.body);

    try {
      const record = await findIdempotencyRecord(scopeKey, idempotencyKey);

      // 3. Registro existe → replay, conflito ou em andamento.
      if (record) {
        // 3a. Chave ainda em processamento (arbiter registrou, resposta não
        //     capturada) → request concorrente com a MESMA chave. Não pode
        //     re-jogar o handler (duplicaria) nem devolver snapshot vazio.
        //     409 com "em andamento" é o contrato correto (RFC 7231).
        if (record.response_code === null) {
          const error = new Error('Esta solicitacao com a mesma Idempotency-Key ja esta em andamento');
          error.statusCode = 409;
          return next(error);
        }

        // 3b. Snapshot completo e mesmo payload → REPLAY da resposta capturada.
        if (record.request_hash === requestHash) {
          const body = record.response_body || {};
          return res.status(record.response_code).json(body);
        }

        // 3c. Snapshot completo, payload divergente → reuso indevido da chave.
        const error = new Error('Idempotency-Key já usada com um corpo de requisição diferente');
        error.statusCode = 409;
        return next(error);
      }

      // 2. Chave nova → expõe o contexto para o handler/controller e instala o
      //    hook de captura. O handler usa `req.idempotencyContext` para registrar
      //    a chave via ARBITER transacional (INSERT ON CONFLICT DO NOTHING).
      req.idempotencyContext = { scopeKey, key: idempotencyKey, requestHash };
      //    A criação REAL da chave (com request_hash, sem snapshot) é feita pelo
      //    ARBITER transacional dentro do handler, ANTES do INSERT do recurso —
      //    dois requests concorrentes com a mesma key disputam o UNIQUE e apenas
      //    um segue; o outro recebe 409. Aqui apenas garantimos que, se o handler
      //    NÃO registrar (ex.: falha antes), a chave fica órfã e será reaproveitável.
      const originalJson = res.json.bind(res);
      const originalStatus = res.status.bind(res);
      let capturedCode = null;
      let capturedBody = null;

      // Captura o BODY sempre que res.json é chamado — independente de o status
      // já ter sido setado. Sem isto, res.status(201).json(body) (padrão de
      // success()) setaria capturedCode via captureStatus e o captureJson
      // ignoraria o body (capturedCode !== null) → snapshot com body vazio.
      res.json = function captureJson(body) {
        if (capturedBody === null) {
          capturedBody = body;
        }
        return originalJson(body);
      };

      // Captura o statusCode final (res.status(code).json(...) e errorHandler).
      res.status = function captureStatus(code) {
        capturedCode = code;
        return originalStatus(code);
      };

      res.once('finish', async () => {
        try {
          const finalCode = capturedCode ?? res.statusCode;
          if (finalCode !== null && capturedBody !== null) {
            await storeIdempotencySnapshot(scopeKey, idempotencyKey, requestHash, finalCode, capturedBody);
          }
          // Se nada foi capturado, a rota não respondeu com JSON — a chave fica
          // sem snapshot; um replay futuro cai em pass-through normal.
        } catch (error) {
          // Falha ao persistir o snapshot NÃO quebra a resposta já enviada.
          req.log?.warn({ err: error }, '[idempotency] falha ao persistir snapshot');
        }
      });

      return next();
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = createIdempotencyMiddleware;
module.exports.computeRequestHash = computeRequestHash;
