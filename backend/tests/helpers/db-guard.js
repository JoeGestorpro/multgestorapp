// tests/helpers/db-guard.js
// Guarda de banco para testes — FONTE ÚNICA da política de proteção.
//
// Identifica produção pelo project ref Supabase real, não pelo domínio
// ("supabase.co"/"supabase.com" sozinho significa apenas "é um projeto
// Supabase", não "é produção").
//
//   produção conhecida (ref abaixo)        -> BLOQUEAR sempre, mesmo se alguém
//                                              apontar TEST_DATABASE_URL para
//                                              ela por engano
//   projeto Supabase desconhecido           -> BLOQUEAR (default-deny)
//   projeto de teste aprovado (ref abaixo)  -> PERMITIR
//   Postgres não-Supabase (Docker, local)   -> PERMITIR (inalterado)
//
// Esta lista não deve crescer por conveniência. Adicionar um ref aqui é
// autorizar aquele banco a ser apagado por testes de integração.
//
// Histórico de identidade (Fase 3A — BARBER-MVP-VALIDATION-001, 2026-08-03):
//   - produção real = mfayajizbkqkcbhqmean (projeto "multgestorv2", sa-east-1,
//     ACTIVE) — confirmado via Supabase MCP list_projects + confirmação humana.
//     É o ref usado por backend/.env (DATABASE_URL/APP_RUNTIME_URL) e pela
//     variável persistente do shell.
//   - fjxqvohrnnxgqeaimdup era rotulado como produção por engano: na verdade é
//     "multgestor-restore-test" (us-east-2, INACTIVE). Não é produção; segue
//     bloqueado por default-deny como ref desconhecido.
//   - unozmgbhohicrtykeakv = "multgestor.v2" (sa-east-1, INACTIVE) — legado;
//     bloqueado por default-deny.
//   - ofyznjgfeqyadaeghtpc era o ref de teste aprovado, mas NÃO existe mais na
//     conta (phantom) — removido. Nenhum ref remoto está aprovado hoje.
//   - A conexão usada pelo backend em produção via Render (env do serviço) não
//     é legível por este ambiente: marcada como NÃO CONFIRMADO no relatório.
//
// Este módulo consolida a política que antes estava duplicada entre
// tests/jest.setup.js e tests/helpers/test-db.js (dívida documentada).

const KNOWN_PRODUCTION_SUPABASE_REFS = ['mfayajizbkqkcbhqmean'];
const APPROVED_TEST_SUPABASE_REFS = [];
const GENERIC_PRODUCTION_INDICATORS = ['production', 'prod-db'];

function extractSupabaseProjectRef(connectionString) {
  try {
    const parsed = new URL(connectionString);

    // Formato do pooler (Supavisor): usuário = "postgres.<ref>"
    if (parsed.username && parsed.username.includes('.')) {
      const ref = parsed.username.split('.')[1];
      if (ref) return ref.toLowerCase();
    }

    // Formato de conexão direta: host = "db.<ref>.supabase.co"
    const hostMatch = parsed.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/i);
    if (hostMatch) return hostMatch[1].toLowerCase();
  } catch (_) {
    // URL malformada — cai no default-deny abaixo (ref indeterminado).
  }
  return null;
}

// Avalia UMA URL concreta. Retorna { blocked, redactedUrl, reason }.
// Não lança — quem decide lançar é assertAllowedDatabaseUrl/guard.
function evaluateDatabaseUrl(dbUrl) {
  const lower = dbUrl.toLowerCase();
  const redactedUrl = dbUrl.replace(/\/\/[^@]+@/, '//[REDACTED]@');
  const isSupabaseHost = lower.includes('supabase.co') || lower.includes('supabase.com');

  if (GENERIC_PRODUCTION_INDICATORS.some((indicator) => lower.includes(indicator))) {
    return {
      blocked: true,
      redactedUrl,
      reason: 'a URL contém um indicador explícito de produção (production/prod-db).',
    };
  }

  if (isSupabaseHost) {
    const ref = extractSupabaseProjectRef(dbUrl);

    if (ref && KNOWN_PRODUCTION_SUPABASE_REFS.includes(ref)) {
      return {
        blocked: true,
        redactedUrl,
        reason: `o project ref '${ref}' é o projeto de produção do MultGestor — nunca utilizável em testes.`,
      };
    }

    if (ref && APPROVED_TEST_SUPABASE_REFS.includes(ref)) {
      return { blocked: false, redactedUrl, reason: null };
    }

    return {
      blocked: true,
      redactedUrl,
      reason: ref
        ? `o project ref '${ref}' não está na lista de projetos de teste aprovados.`
        : 'não foi possível determinar o project ref da string de conexão Supabase (default-deny).',
    };
  }

  return { blocked: false, redactedUrl, reason: null };
}

// Lança se a URL for desautorizada. Usada também para validar
// APP_RUNTIME_URL / ADMIN_DATABASE_URL (não apenas TEST/DATABASE).
function assertAllowedDatabaseUrl(dbUrl) {
  const { blocked, redactedUrl, reason } = evaluateDatabaseUrl(dbUrl);
  if (blocked) {
    throw new Error(
      'FATAL: Test attempted to connect to a disallowed database. ' + reason + ' ' +
      'Set TEST_DATABASE_URL to an isolated test database (an approved Supabase test project or a non-Supabase Postgres). ' +
      'URL: ' + redactedUrl
    );
  }
}

// Usada pelo jest.setup.js. Com URL configurada, bloqueia se desautorizada;
// sem URL (unit tests sem banco), não bloqueia nada.
function assertTestDatabaseAllowed() {
  const dbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || '';
  if (!dbUrl) return;
  assertAllowedDatabaseUrl(dbUrl);
}

// Usada por chamadas explícitas em testes (test-db.test.js, test-database.js).
// Sem URL, lança com instrução de configuração.
function guardAgainstProduction() {
  const dbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || '';
  if (!dbUrl) {
    throw new Error(
      'TEST_DATABASE_URL or DATABASE_URL is not set. ' +
      'Tests require an isolated database. ' +
      'Set TEST_DATABASE_URL to a dedicated test database.'
    );
  }
  assertAllowedDatabaseUrl(dbUrl);
}

// A máquina do desenvolvedor pode manter DATABASE_URL persistente apontando
// para o pooler de produção (ref mfayajizbkqkcbhqmean). Quando um
// TEST_DATABASE_URL local e aprovado está configurado, ele tem precedência:
// DATABASE_URL passa a apontar para o banco de teste. Seguro porque a guarda
// valida TEST_DATABASE_URL (e agora DATABASE_URL) antes de qualquer conexão;
// sem TEST_DATABASE_URL configurado, nada é alterado e a default-deny segue
// valendo (produção bloqueada, refs desconhecidos bloqueados).
function neutralizePersistentEnv() {
  if (process.env.TEST_DATABASE_URL) {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  }
}

module.exports = {
  KNOWN_PRODUCTION_SUPABASE_REFS,
  APPROVED_TEST_SUPABASE_REFS,
  GENERIC_PRODUCTION_INDICATORS,
  extractSupabaseProjectRef,
  evaluateDatabaseUrl,
  assertAllowedDatabaseUrl,
  assertTestDatabaseAllowed,
  guardAgainstProduction,
  neutralizePersistentEnv,
};
