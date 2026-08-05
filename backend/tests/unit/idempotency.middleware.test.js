'use strict';

// Testes do middleware de idempotência HTTP (Core/transporte).
//
// Unidade: mocka o pool do middleware (config/database) e testa o fluxo:
//   - sem Idempotency-Key → pass-through;
//   - chave nova → instala hook de captura e passa (handler registra via arbiter);
//   - chave com snapshot completo + hash igual → REPLAY da resposta capturada;
//   - chave com snapshot + hash divergente → 409;
//   - chave registrada (response_code NULL, em andamento) → 409;
//   - snapshot só é gravado se request_hash bate e ainda não há snapshot.

jest.mock('../../src/config/database', () => {
  return {
    query: jest.fn(),
  };
});

const createIdempotencyMiddleware = require('../../src/middlewares/idempotency.middleware');
const pool = require('../../src/config/database');

function makeReq(overrides = {}) {
  return {
    method: 'POST',
    originalUrl: '/api/public/booking/acme/appointments',
    url: '/api/public/booking/acme/appointments',
    headers: {},
    body: { serviceId: 'svc-1', customerName: 'João' },
    log: { warn: jest.fn() },
    ...overrides,
  };
}

function makeRes() {
  const finishHandlers = [];
  const res = {
    statusCode: 200,
    status: jest.fn(function status(code) {
      res.statusCode = code;
      return res;
    }),
    json: jest.fn(function json(body) {
      return res;
    }),
    on: jest.fn(function on(event, cb) {
      if (event === 'finish' && cb) finishHandlers.push(cb);
      return res;
    }),
    once: jest.fn(function once(event, cb) {
      // Espelha `on`: o middleware usa res.once('finish', ...).
      return res.on(event, cb);
    }),
    // Utilitário do teste: dispara o finish MANUALMENTE (após o handler rodar).
    _fireFinish() {
      for (const cb of finishHandlers.splice(0)) cb();
    },
  };
  return res;
}

describe('Idempotency Middleware (unit)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sem Idempotency-Key → passa direto (next chamado, sem hook)', async () => {
    const mw = createIdempotencyMiddleware({ getScopeKey: () => 'acme' });
    const req = makeReq();
    const res = makeRes();
    const next = jest.fn();

    await mw(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.on).not.toHaveBeenCalled();
    expect(pool.query).not.toHaveBeenCalled();
  });

  it('chave nova → expõe req.idempotencyContext e instala hook de captura', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] }); // findIdempotencyRecord
    const mw = createIdempotencyMiddleware({ getScopeKey: () => 'acme' });
    const req = makeReq({ headers: { 'idempotency-key': 'key-1' } });
    const res = makeRes();
    const next = jest.fn();

    await mw(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.idempotencyContext).toEqual({
      scopeKey: 'acme',
      key: 'key-1',
      requestHash: expect.any(String),
    });
    expect(res.on).toHaveBeenCalledWith('finish', expect.any(Function));
  });

  it('replay: snapshot completo + hash igual → devolve a resposta capturada exata', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{
        idempotency_key: 'key-1',
        request_hash: createIdempotencyMiddleware.computeRequestHash(
          'POST', '/api/public/booking/acme/appointments', { serviceId: 'svc-1', customerName: 'João' }
        ),
        response_code: 201,
        response_body: { success: true, data: { id: 'apt-1' }, message: 'Agendamento criado com sucesso.' },
      }],
    });
    const mw = createIdempotencyMiddleware({ getScopeKey: () => 'acme' });
    const req = makeReq({ headers: { 'idempotency-key': 'key-1' } });
    const res = makeRes();
    const next = jest.fn();

    await mw(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: { id: 'apt-1' },
      message: 'Agendamento criado com sucesso.',
    });
  });

  it('hash divergente com snapshot completo → 409 (reuso indevido da chave)', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{
        idempotency_key: 'key-1',
        request_hash: 'hash-diferente',
        response_code: 201,
        response_body: { success: true, data: {} },
      }],
    });
    const mw = createIdempotencyMiddleware({ getScopeKey: () => 'acme' });
    const req = makeReq({ headers: { 'idempotency-key': 'key-1' } });
    const res = makeRes();
    const next = jest.fn();

    await mw(req, res, next);

    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(409);
    expect(error.message).toMatch(/diferente/);
  });

  it('chave em andamento (response_code NULL) → 409, não re-joga handler', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{
        idempotency_key: 'key-1',
        request_hash: 'qualquer',
        response_code: null,
        response_body: null,
      }],
    });
    const mw = createIdempotencyMiddleware({ getScopeKey: () => 'acme' });
    const req = makeReq({ headers: { 'idempotency-key': 'key-1' } });
    const res = makeRes();
    const next = jest.fn();

    await mw(req, res, next);

    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(409);
    expect(error.message).toMatch(/em andamento/);
  });

  it('captura a resposta e persiste o snapshot no finish (UPDATE condicional)', async () => {
    // 1) findIdempotencyRecord → sem registro.
    pool.query.mockResolvedValueOnce({ rows: [] });

    const mw = createIdempotencyMiddleware({ getScopeKey: () => 'acme' });
    const req = makeReq({ headers: { 'idempotency-key': 'key-2' } });
    const res = makeRes();
    const next = jest.fn();

    await mw(req, res, next);

    // Simula o handler respondendo 201 via res.status(201).json(body) — o fluxo
    // REAL de success(). Antes do fix, captureStatus setava capturedCode e o
    // captureJson ignorava o body (capturedCode !== null) → snapshot com body vazio.
    res.status(201).json({ success: true, data: { id: 'apt-2' }, message: 'Agendamento criado com sucesso.' });

    // Dispara o finish AGORA (handler já rodou, hook já capturou).
    res._fireFinish();
    // cb async → espera o microtask do pool.query resolver.
    await new Promise((resolve) => setImmediate(resolve));

    const updateCall = pool.query.mock.calls.find(
      (call) => typeof call[0] === 'string' && call[0].trim().startsWith('UPDATE idempotency_keys')
    );
    expect(updateCall).toBeTruthy();
    expect(updateCall[1][3]).toBe(201);
    expect(updateCall[1][4]).toContain('apt-2');
    // Guard: WHERE request_hash = $3 AND response_code IS NULL
    expect(updateCall[0]).toContain('response_code IS NULL');
  });

  it('sem scopeKey (getScopeKey null) → 500', async () => {
    const mw = createIdempotencyMiddleware({ getScopeKey: () => null });
    const req = makeReq({ headers: { 'idempotency-key': 'key-3' } });
    const res = makeRes();
    const next = jest.fn();

    await mw(req, res, next);

    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(500);
  });

  it('factory sem getScopeKey → lança erro em tempo de construção', () => {
    expect(() => createIdempotencyMiddleware({})).toThrow(/getScopeKey/);
  });
});
