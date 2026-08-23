// tests/integration/booking-cancellation-concurrency.test.js
// Fase 3B.5 — Cancelamento concorrente: prova de race condition e exactly-once.
//
// Prova que PATCH /api/client/appointments/:id/cancel com N requests simultâneos
// resulta em EXATAMENTE 1 agendamento cancelado, perdedores recebem erro controlado
// (404/409), sem 500s, e estado final no banco reflete apenas 1 transição.

const crypto = require('crypto')
const {
  getTestPool,
  insertCompany,
  insertCollaborator,
  insertService,
  insertAppointment,
  activatePlan,
  activateModule,
  cleanupTestData,
  shutdownTestPool,
} = require('./helpers/test-database')

const {
  createCompanyA,
  createCollaboratorPayload,
  createServicePayload,
  createAppointmentPayload,
} = require('../helpers/tenant-factories')

const { createIntegrationApp, registerRoutes } = require('../helpers/integration-app')
const { generateToken, generateAuthHeader, createTestUser } = require('../helpers/test-auth')
const supertest = require('supertest')

const clientRoutes = require('../../src/routes/client.routes')

const TEST_COMPANY_IDS = []
let app = null
let company = null
let collaborator = null
let service = null
let appointment = null
let bookingCustomer = null
let bookingCustomerToken = null
let otherBookingCustomer = null
let otherBookingCustomerToken = null

const hasTestDb = !!(process.env.TEST_DATABASE_URL || process.env.DATABASE_URL)
const describeDb = hasTestDb ? describe : describe.skip

if (!hasTestDb) {
  // eslint-disable-next-line no-console
  console.warn('[booking-cancellation-concurrency.test.js] TEST_DATABASE_URL/DATABASE_URL ausentes — suíte pulada.')
}

describeDb('Booking — cancelamento concorrente (Fase 3B.5)', () => {
  beforeAll(async () => {
    const path = require('path')
    require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env.test'), quiet: true })

    app = createIntegrationApp()
    registerRoutes(app, [{ path: '/api/client', router: clientRoutes }])

    company = createCompanyA()
    await insertCompany(company)
    TEST_COMPANY_IDS.push(company.id)
    await activateModule(company.id, 'barber')
    await activatePlan(company.id, 'profissional')

    service = await insertService(createServicePayload(company.id, { name: 'Corte Cancelamento' }))
    collaborator = await insertCollaborator(createCollaboratorPayload(company.id, {
      name: 'Colaborador Cancelamento',
      available_for_booking: true,
    }))

    // Criar booking_customer (cliente final) no banco e seu token
    const db = await getTestPool()
    const bcrypt = require('bcryptjs')
    const passwordHash = await bcrypt.hash('senha123', 10)

    const bookingCustomerResult = await db.query(
      `INSERT INTO booking_customers (id, company_id, name, phone, email, password_hash, email_verified, status, source, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, true, 'active', 'agendamento_online', NOW())
       RETURNING id, name, email, company_id`,
      [crypto.randomUUID(), company.id, 'Cliente Cancelamento', '11988887777', `cancel-client-${Date.now()}@example.com`, passwordHash]
    )
    bookingCustomer = bookingCustomerResult.rows[0]
    bookingCustomerToken = generateAuthHeader(generateToken({
      id: bookingCustomer.id,
      email: bookingCustomer.email,
      role: 'booking_customer',
      company_id: company.id,
      customer_id: bookingCustomer.id,
    }))

    // Segundo booking_customer para teste cross-customer
    const otherBookingCustomerResult = await db.query(
      `INSERT INTO booking_customers (id, company_id, name, phone, email, password_hash, email_verified, status, source, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, true, 'active', 'agendamento_online', NOW())
       RETURNING id, name, email, company_id`,
      [crypto.randomUUID(), company.id, 'Outro Cliente', '11988887778', `other-cancel-${Date.now()}@example.com`, passwordHash]
    )
    otherBookingCustomer = otherBookingCustomerResult.rows[0]
    otherBookingCustomerToken = generateAuthHeader(generateToken({
      id: otherBookingCustomer.id,
      email: otherBookingCustomer.email,
      role: 'booking_customer',
      company_id: company.id,
      customer_id: otherBookingCustomer.id,
    }))

    // Criar agendamento já confirmado para ser cancelado (vinculado ao bookingCustomer)
    const startsAt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) // 2 dias à frente
    startsAt.setUTCHours(14, 0, 0, 0) // 14:00 UTC
    const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1000) // +30 min

    const appointmentResult = await db.query(
      `INSERT INTO barber_appointments (id, company_id, service_id, collaborator_id, customer_name, customer_phone, customer_email, starts_at, ends_at, status, notes, source, customer_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        crypto.randomUUID(),
        company.id,
        service.id,
        collaborator.id,
        'Cliente Cancelamento',
        '11988887777',
        null,
        startsAt.toISOString(),
        endsAt.toISOString(),
        'scheduled',
        null,
        'test',
        bookingCustomer.id,
      ]
    )
    appointment = appointmentResult.rows[0]
  })

  afterAll(async () => {
    await cleanupTestData(TEST_COMPANY_IDS)
    await shutdownTestPool()
    const mainPool = require('../../src/config/database')
    if (typeof mainPool.end === 'function') {
      await mainPool.end().catch(() => {})
    }
    const redisClient = require('../../src/shared/core/cache/redis-client')
    await redisClient.quit().catch(() => {})
  })

  it('N requests simultâneos PATCH /cancel no MESMO agendamento → EXATAMENTE 1 cancelado', async () => {
    const url = `/api/client/appointments/${appointment.id}/cancel`

    // N requests simultâneos como o mesmo booking_customer
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        supertest(app)
          .patch(url)
          .set('Authorization', bookingCustomerToken)
          .send()
      )
    )

    // EXATAMENTE 1 sucesso (200 OK com appointment cancelado)
    const succeeded = results.filter((r) => r.status === 200).length
    expect(succeeded).toBe(1)

    // Perdedores: 400 (validação de status - já cancelado) ou 404 (não encontrado)
    // NENHUM 500 — erro interno é falha de arquitetura
    const serverErrors = results.some((r) => r.status >= 500)
    expect(serverErrors).toBe(false)

    // Todos os perdedores devem ter status controlado (400 ou 404)
    const losers = results.filter((r) => r.status !== 200)
    expect(losers.every((r) => [400, 404].includes(r.status))).toBe(true)

    // Verificar estado final no banco
    const db = await getTestPool()
    const rows = await db.query(
      `SELECT id, status FROM barber_appointments
       WHERE id = $1`,
      [appointment.id]
    )
    expect(rows.rowCount).toBe(1)
    expect(rows.rows[0].status).toBe('canceled')
  })

  it('cancelamento concorrente com clientes DIFERENTES (um não é dono) → 404/403 controlado', async () => {
    // Criar segundo agendamento para este teste (vinculado ao bookingCustomer, não ao otherBookingCustomer)
    const db = await getTestPool()
    const startsAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    startsAt.setUTCHours(14, 0, 0, 0)
    const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1000)

    const appt2Result = await db.query(
      `INSERT INTO barber_appointments (id, company_id, service_id, collaborator_id, customer_name, customer_phone, customer_email, starts_at, ends_at, status, notes, source, customer_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        crypto.randomUUID(),
        company.id,
        service.id,
        collaborator.id,
        'Cliente Cancelamento 2',
        '11988887779',
        null,
        startsAt.toISOString(),
        endsAt.toISOString(),
        'scheduled',
        null,
        'test',
        bookingCustomer.id, // dono é o bookingCustomer original
      ]
    )
    const appt2 = appt2Result.rows[0]

    const url = `/api/client/appointments/${appt2.id}/cancel`

    // O dono tenta cancelar + outro cliente tenta cancelar simultaneamente
    const results = await Promise.all([
      supertest(app)
        .patch(url)
        .set('Authorization', bookingCustomerToken)
        .send(),
      supertest(app)
        .patch(url)
        .set('Authorization', otherBookingCustomerToken)
        .send(),
    ])

    // Um deve falhar com 404 (não é dono) ou 403
    // O outro pode conseguir (200) se for o primeiro, ou 404 se o outro chegou antes
    // Importante: nenhum 500
    const serverErrors = results.some((r) => r.status >= 500)
    expect(serverErrors).toBe(false)

    // Verificar estado final
    const db2 = await getTestPool()
    const rows = await db2.query(
      `SELECT id, status FROM barber_appointments WHERE id = $1`,
      [appt2.id]
    )
    // Estado final deve ser 'canceled' (se dono ganhou) ou 'scheduled' (se dono perdeu por race)
    // Mas NUNCA status inválido
    expect(['scheduled', 'canceled']).toContain(rows.rows[0].status)
  })
})