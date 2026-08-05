// tests/helpers/test-db.js
// Database utilities for tests — with PRODUCTION PROTECTION
//
// A política de proteção de banco foi consolidada em db-guard.js (fonte única,
// usada por este arquivo E por jest.setup.js), eliminando a duplicação que
// existia entre os dois (dívida registrada aqui anteriormente). Este arquivo
// re-exporta a guarda e mantém os utilitários de cleanup de fixtures.

// Re-exporta a guarda consolidada (funções + listas de refs).
const guard = require('./db-guard');

async function cleanupCompany(pool, companyId) {
  if (!companyId) return

  const tables = [
    'barber_sales',
    'barber_appointments',
    'barber_services',
    'barber_collaborators',
    'barber_suppliers',
    'barber_products',
    'barber_cash_sessions',
    'barber_cash_movements',
    'barber_advances',
    'barber_settlements',
    'barber_booking_settings',
    'barber_booking_blocks',
    'barber_booking_landing',
    'barber_client_notes',
    'barber_client_events',
    'barber_client_tags',
    'company_modules',
    'first_access_tokens',
    'password_reset_tokens',
    'pin_reset_tokens',
    'email_verification_tokens',
    'booking_customers',
    'auth_audit_logs',
    'barber_audit_logs',
    'users',
    'companies',
  ]

  for (const table of tables) {
    try {
      // "companies" identifica a própria empresa por "id", não "company_id".
      // Usar a coluna errada aqui fazia o DELETE falhar sempre (silenciosamente,
      // pelo catch abaixo) e a empresa nunca era removida entre execuções.
      const column = table === 'companies' ? 'id' : 'company_id'
      await pool.query(
        `DELETE FROM ${table} WHERE ${column} = $1`,
        [companyId]
      )
    } catch {
      // Table may not exist — skip silently
    }
  }
}

async function cleanupEmails(pool, emails) {
  if (!emails || emails.length === 0) return

  try {
    await pool.query('DELETE FROM auth_audit_logs WHERE email = ANY($1)', [emails])
    await pool.query('DELETE FROM users WHERE email = ANY($1)', [emails])
  } catch {
    // Tables may not exist
  }
}

async function cleanupModules(pool, slugs) {
  if (!slugs || slugs.length === 0) return

  for (const slug of slugs) {
    try {
      await pool.query('DELETE FROM modules WHERE slug = $1', [slug])
    } catch {
      // Module may not exist
    }
  }
}

// Aplica os GRANTs da role app_runtime (idempotente) antes dos testes.
// Espelha o passo do CI (ci.yml): role criada externamente + este arquivo SQL.
// Usa a conexão ADMIN (superuser/postgres) — por isso o caller deve passar um
// pool/role com privilégios de GRANT. Nunca roda em produção (guard cobre).
async function applyRuntimeRoleGrants(adminPool) {
  const fs = require('fs')
  const path = require('path')
  const sqlPath = path.join(__dirname, '..', '..', 'src', 'database', 'runtime_role_grants.sql')
  const sql = fs.readFileSync(sqlPath, 'utf8')
  await adminPool.query(sql)
}

module.exports = {
  ...guard,
  cleanupCompany,
  cleanupEmails,
  cleanupModules,
  applyRuntimeRoleGrants,
}
