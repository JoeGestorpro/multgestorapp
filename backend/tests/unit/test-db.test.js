// Jest: globals (describe, it, expect, afterEach) are available automatically
const {
  guardAgainstProduction,
  neutralizePersistentEnv,
} = require('../helpers/test-db')

// Remove todas as variáveis de conexão que poderiam interferir na avaliação.
// Bug corrigido (G4): os testes de bloqueio não apagavam TEST_DATABASE_URL, e a
// guarda lê TEST_DATABASE_URL || DATABASE_URL — com TEST_DATABASE_URL setada
// (CI/local com .env.test) a URL "de produção" era ignorada e o teste falhava.
function clearConnectionEnv() {
  delete process.env.DATABASE_URL
  delete process.env.TEST_DATABASE_URL
  delete process.env.APP_RUNTIME_URL
  delete process.env.ADMIN_DATABASE_URL
  delete process.env.SUPABASE_TEST_ALLOW
}

describe('Database Production Protection', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('throws when no DATABASE_URL is set', () => {
    clearConnectionEnv()

    expect(() => guardAgainstProduction()).toThrow(
      'TEST_DATABASE_URL or DATABASE_URL is not set'
    )
  })

  it('throws when URL contains supabase.co (production indicator)', () => {
    clearConnectionEnv()
    process.env.DATABASE_URL = 'postgres://user:pass@db.xyz123.supabase.co:5432/production'

    expect(() => guardAgainstProduction()).toThrow(
      'FATAL: Test attempted to connect to a disallowed database'
    )
  })

  it('throws when URL contains production keyword', () => {
    clearConnectionEnv()
    process.env.DATABASE_URL = 'postgres://user:pass@host:5432/my-production-db'

    expect(() => guardAgainstProduction()).toThrow(
      'FATAL: Test attempted to connect to a disallowed database'
    )
  })

  it('passes for test database URL', () => {
    clearConnectionEnv()
    process.env.TEST_DATABASE_URL = 'postgres://user:pass@localhost:5432/test_db'

    expect(() => guardAgainstProduction()).not.toThrow()
  })

  it('passes for localhost database', () => {
    clearConnectionEnv()
    process.env.DATABASE_URL = 'postgres://postgres:postgres@localhost:5432/multgestor_test'

    expect(() => guardAgainstProduction()).not.toThrow()
  })

  it('blocks the known MultGestor production project ref (mfayajizbkqkcbhqmean) even as TEST_DATABASE_URL', () => {
    clearConnectionEnv()
    process.env.TEST_DATABASE_URL =
      'postgresql://postgres.mfayajizbkqkcbhqmean:pass@aws-1-sa-east-1.pooler.supabase.com:6543/postgres'

    expect(() => guardAgainstProduction()).toThrow(
      'é o projeto de produção do MultGestor'
    )
  })

  it('blocks the removed test project ref (default-deny for any remote ref)', () => {
    clearConnectionEnv()
    process.env.TEST_DATABASE_URL =
      'postgresql://postgres.ofyznjgfeqyadaeghtpc:pass@aws-1-us-west-2.pooler.supabase.com:5432/postgres'

    expect(() => guardAgainstProduction()).toThrow(
      'não está na lista de projetos de teste aprovados'
    )
  })

  it('blocks a Supabase ref that is not production but unknown (former mislabeled prod ref)', () => {
    clearConnectionEnv()
    process.env.TEST_DATABASE_URL =
      'postgresql://postgres.fjxqvohrnnxgqeaimdup:pass@aws-1-us-east-2.pooler.supabase.com:6543/postgres'

    expect(() => guardAgainstProduction()).toThrow(
      'não está na lista de projetos de teste aprovados'
    )
  })

  it('blocks an unrecognized Supabase project ref (default-deny)', () => {
    clearConnectionEnv()
    process.env.TEST_DATABASE_URL =
      'postgresql://postgres.someunknownref:pass@aws-1-us-east-1.pooler.supabase.com:6543/postgres'

    expect(() => guardAgainstProduction()).toThrow(
      'não está na lista de projetos de teste aprovados'
    )
  })

  it('redacts credentials in error message', () => {
    clearConnectionEnv()
    process.env.DATABASE_URL = 'postgres://admin:secret123@db.prod.supabase.co:5432/prod'

    try {
      guardAgainstProduction()
    } catch (error) {
      expect(error.message).not.toContain('admin')
      expect(error.message).not.toContain('secret123')
      expect(error.message).toContain('[REDACTED]')
    }
  })
})

describe('neutralizePersistentEnv', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('overrides a persistent production DATABASE_URL when TEST_DATABASE_URL is set', () => {
    process.env.TEST_DATABASE_URL = 'postgres://postgres:postgres@localhost:5432/multgestor_test'
    process.env.DATABASE_URL =
      'postgresql://postgres.mfayajizbkqkcbhqmean:pass@aws-1-sa-east-1.pooler.supabase.com:6543/postgres'

    neutralizePersistentEnv()

    expect(process.env.DATABASE_URL).toBe(process.env.TEST_DATABASE_URL)
    expect(() => guardAgainstProduction()).not.toThrow()
  })

  it('does not touch DATABASE_URL when TEST_DATABASE_URL is absent (default-deny intact)', () => {
    delete process.env.TEST_DATABASE_URL
    process.env.DATABASE_URL =
      'postgresql://postgres.mfayajizbkqkcbhqmean:pass@aws-1-sa-east-1.pooler.supabase.com:6543/postgres'

    neutralizePersistentEnv()

    expect(process.env.DATABASE_URL).toContain('pooler.supabase.com')
    expect(() => guardAgainstProduction()).toThrow(
      'é o projeto de produção do MultGestor'
    )
  })
})
