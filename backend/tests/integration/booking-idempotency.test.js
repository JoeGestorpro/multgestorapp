// tests/integration/booking-idempotency.test.js
// Fase 3B.1 — Idempotência do booking público (Idempotency-Key).
//
// Prova end-to-end (roteador real + middleware + arbiter transacional):
//   1. MESMA chave + MESMO payload (sequencial) → REPLAY exato: mesmo 201, mesmo
//      appointment id, sem criar duplicado.
//   2. MESMA chave + payload DIVERGENTE → 409 (reuso indevido da chave).
//   3. N requests CONCORRENTES com a MESMA chave → exatamente 1 agendamento.
//
// Sem TEST_DATABASE_URL → suíte pulada (mesmo padrão de tenant-isolation).

const crypto = require('crypto')
const {
  getTestPool,
  insertCompany,
  insertCollaborator,
  insertService,
  activatePlan,
  activateModule,
  cleanupTestData,
  shutdownTestPool,
} = require('./helpers/test-database')

const {
  createCompanyA,
  createCollaboratorPayload,
  createServicePayload,
} = require('../helpers/tenant-factories')

const { createIntegrationApp, registerRoutes } = require('../helpers/integration-app')
const supertest = require('supertest')

const publicBookingRoutes = require('../../src/routes/public-booking.routes')

function nextBusinessDateAtUtcHour(minDaysAhead, hourUtc) {
  let date = new Date(Date.now() + minDaysAhead * 24 * 60 * 60 * 1000)
  date.setUTCHours(hourUtc, 0, 0, 0)
  while (date.getUTCDay() === 0) {
    date = new Date(date.getTime() + 24 * 60 * 60 * 1000)
  }
  return date
}

// O middleware persiste o snapshot no evento 'finish' da resposta (fire-and-forget).
// Para o teste sequencial de replay, esperamos o snapshot ser gravado antes do
// segundo request — senão o 2º request cai em 409 "em andamento" (raça legítima,
// mas não é o que este caso quer provar). Poll no banco com timeout curto.
async function waitForSnapshot(scopeKey, idempotencyKey, timeoutMs = 3000) {
  const db = await getTestPool()
  const deadline = Date.now() + timeoutMs
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const rows = await db.query(
      `SELECT response_code FROM idempotency_keys
       WHERE scope_key = $1 AND idempotency_key = $2`,
      [scopeKey, idempotencyKey]
    )
    if (rows.rows.length > 0 && rows.rows[0].response_code !== null) {
      return rows.rows[0].response_code
    }
    if (Date.now() > deadline) {
      throw new Error(`[booking-idempotency] snapshot nao persistido em ${timeoutMs}ms`)
    }
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
}

const TEST_COMPANY_IDS = []
let app = null
let company = null
let collaborator = null
let service = null

const hasTestDb = !!(process.env.TEST_DATABASE_URL || process.env.DATABASE_URL)
const describeDb = hasTestDb ? describe : describe.skip

if (!hasTestDb) {
  // eslint-disable-next-line no-console
  console.warn('[booking-idempotency.test.js] TEST_DATABASE_URL/DATABASE_URL ausentes — suíte pulada.')
}

describeDb('Booking público — idempotência por Idempotency-Key (Fase 3B.1)', () => {
  beforeAll(async () => {
    const path = require('path')
    require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env.test'), quiet: true })

    app = createIntegrationApp()
    registerRoutes(app, [{ path: '/api/public', router: publicBookingRoutes }])

    company = createCompanyA()
    await insertCompany(company)
    TEST_COMPANY_IDS.push(company.id)
    await activateModule(company.id, 'barber')
    await activatePlan(company.id, 'profissional')

    service = await insertService(createServicePayload(company.id, { name: 'Corte Idempotencia' }))
    collaborator = await insertCollaborator(createCollaboratorPayload(company.id, {
      name: 'Colaborador Idempotencia',
      available_for_booking: true,
    }))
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

  function baseUrl() {
    return `/api/public/booking/${company.public_booking_slug}/appointments`
  }

  function payload(startsAt, customerName) {
    return {
      serviceId: service.id,
      collaboratorId: collaborator.id,
      customerName,
      customerPhone: '11999990000',
      startsAt: startsAt.toISOString(),
    }
  }

  it('MESMA chave + MESMO payload (sequencial) → replay exato, sem duplicar agendamento', async () => {
    const startsAt = nextBusinessDateAtUtcHour(6, 14)
    const url = baseUrl()
    const idemKey = `seq-${crypto.randomUUID()}`
    const body = payload(startsAt, 'Cliente Idempotencia Sequencial')

    const first = await supertest(app).post(url).set('Idempotency-Key', idemKey).send(body)
    expect(first.status).toBe(201)
    const appointmentId = first.body.data.id
    expect(appointmentId).toBeTruthy()

    // Espera o snapshot do 201 ser persistido (evento finish é fire-and-forget).
    await waitForSnapshot(company.public_booking_slug, idemKey)

    const second = await supertest(app).post(url).set('Idempotency-Key', idemKey).send(body)
    expect(second.status).toBe(201)
    // Replay EXATO: mesmo id de agendamento, mesmo body.
    expect(second.body).toEqual(first.body)
    expect(second.body.data.id).toBe(appointmentId)

    // Apenas 1 agendamento criado no banco para esta chave.
    const db = await getTestPool()
    const rows = await db.query(
      `SELECT id FROM barber_appointments
       WHERE company_id = $1 AND collaborator_id = $2 AND customer_name = $3`,
      [company.id, collaborator.id, 'Cliente Idempotencia Sequencial']
    )
    expect(rows.rowCount).toBe(1)
  })

  it('MESMA chave + payload DIVERGENTE → 409 (reuso indevido da chave)', async () => {
    const startsAt = nextBusinessDateAtUtcHour(7, 15)
    const url = baseUrl()
    const idemKey = `div-${crypto.randomUUID()}`

    const first = await supertest(app).post(url).set('Idempotency-Key', idemKey).send(payload(startsAt, 'Cliente Divergente A'))
    expect(first.status).toBe(201)
    await waitForSnapshot(company.public_booking_slug, idemKey)

    // Payload com cliente diferente — mesma chave.
    const second = await supertest(app).post(url).set('Idempotency-Key', idemKey).send(payload(startsAt, 'Cliente Divergente B'))
    expect(second.status).toBe(409)
    expect(second.body.error).toMatch(/diferente/)
  })

  it('N requests CONCORRENTES com a MESMA chave → exatamente 1 agendamento', async () => {
    const startsAt = nextBusinessDateAtUtcHour(8, 16)
    const url = baseUrl()
    const idemKey = `conc-${crypto.randomUUID()}`
    const body = payload(startsAt, 'Cliente Idempotencia Concorrente')

    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        supertest(app).post(url).set('Idempotency-Key', idemKey).send(body)
      )
    )

    // Nenhum 500 — requests concorrentes com a MESMA chave nunca erro interno.
    expect(results.some((r) => r.status >= 500)).toBe(false)

    // Idempotência: todo 201 (real ou replay) é a MESMA resposta, e pelo menos
    // um vence. Requests que chegam durante o processamento podem receber 409
    // "em andamento" (chave sem snapshot ainda) — isso também é aceitável.
    const created = results.filter((r) => r.status === 201)
    expect(created.length).toBeGreaterThanOrEqual(1)
    // toEqual = igualdade profunda SEM comparar ordem das chaves. O replay devolve
    // o body via jsonb (Postgres reordena chaves por tamanho/alfabética), então a
    // ordem das chaves difere da resposta real mesmo com valores idênticos.
    for (const r of created) {
      expect(r.body).toEqual(created[0].body)
    }

    // Apenas 1 agendamento persistido para a chave.
    const db = await getTestPool()
    const rows = await db.query(
      `SELECT id FROM barber_appointments
       WHERE company_id = $1 AND collaborator_id = $2 AND customer_name = $3`,
      [company.id, collaborator.id, 'Cliente Idempotencia Concorrente']
    )
    expect(rows.rowCount).toBe(1)
  })
})
