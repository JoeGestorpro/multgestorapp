// tests/integration/appointment-concurrency.test.js
// Fase 3B.1 — Concorrência de criação de agendamento (dupla reserva).
//
// Prova que a EXCLUDE constraint + advisory lock garantem EXATAMENTE 1
// agendamento criado quando N requests concorrentes disputam o MESMO slot do
// MESMO colaborador — e que slots/collaborators DISTINTOS não bloqueiam.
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

// Próximo dia útil às 14:00 UTC (10:00 America/Cuiaba, dentro da janela default).
function nextBusinessDateAtUtcHour(minDaysAhead, hourUtc) {
  let date = new Date(Date.now() + minDaysAhead * 24 * 60 * 60 * 1000)
  date.setUTCHours(hourUtc, 0, 0, 0)
  while (date.getUTCDay() === 0) {
    date = new Date(date.getTime() + 24 * 60 * 60 * 1000)
  }
  return date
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
  console.warn('[appointment-concurrency.test.js] TEST_DATABASE_URL/DATABASE_URL ausentes — suíte pulada.')
}

describeDb('Appointment — concorrência de criação (Fase 3B.1)', () => {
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

    service = await insertService(createServicePayload(company.id, { name: 'Corte Concorrencia' }))
    collaborator = await insertCollaborator(createCollaboratorPayload(company.id, {
      name: 'Colaborador Concorrencia',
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

  it('N requests no MESMO slot do MESMO colaborador → EXATAMENTE 1 agendamento criado', async () => {
    const startsAt = nextBusinessDateAtUtcHour(6, 14)
    const url = `/api/public/booking/${company.public_booking_slug}/appointments`

    const payload = {
      serviceId: service.id,
      collaboratorId: collaborator.id,
      customerName: 'Cliente Concorrencia',
      customerPhone: '11977776666',
      startsAt: startsAt.toISOString(),
    }

    // N requests simultâneos, sem Idempotency-Key (idempotência NÃO mascara
    // o resultado: a garantia aqui é do lock + EXCLUDE, não do middleware).
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        supertest(app).post(url).send(payload)
      )
    )

    const created = results.filter((r) => r.status === 201).length
    expect(created).toBe(1)

    // Nenhum 500 — perdedores recebem 409 (conflito), nunca erro interno.
    expect(results.some((r) => r.status >= 500)).toBe(false)

    const db = await getTestPool()
    const rows = await db.query(
      `SELECT id FROM barber_appointments
       WHERE company_id = $1 AND collaborator_id = $2 AND status = 'scheduled'`,
      [company.id, collaborator.id]
    )
    expect(rows.rowCount).toBe(1)
  })

  it('slots DISTINTOS do MESMO colaborador → ambos criados (sem falso bloqueio)', async () => {
    const base = nextBusinessDateAtUtcHour(7, 14)
    const url = `/api/public/booking/${company.public_booking_slug}/appointments`

    // 14:00 e 16:00 (mesma janela, sem sobreposição: serviço de 30min).
    const slot1 = base.toISOString()
    const slot2 = new Date(base.getTime() + 2 * 60 * 60 * 1000).toISOString()

    const results = await Promise.all([
      supertest(app).post(url).send({
        serviceId: service.id,
        collaboratorId: collaborator.id,
        customerName: 'Slot 1',
        customerPhone: '11911112222',
        startsAt: slot1,
      }),
      supertest(app).post(url).send({
        serviceId: service.id,
        collaboratorId: collaborator.id,
        customerName: 'Slot 2',
        customerPhone: '11933334444',
        startsAt: slot2,
      }),
    ])

    expect(results.filter((r) => r.status === 201).length).toBe(2)
  })

  it('colaboradores DISTINTOS no MESMO horário → ambos criados', async () => {
    const collaborator2 = await insertCollaborator(createCollaboratorPayload(company.id, {
      name: 'Colaborador B Concorrencia',
      available_for_booking: true,
    }))
    const startsAt = nextBusinessDateAtUtcHour(8, 14)
    const url = `/api/public/booking/${company.public_booking_slug}/appointments`

    const results = await Promise.all([
      supertest(app).post(url).send({
        serviceId: service.id,
        collaboratorId: collaborator.id,
        customerName: 'Colab A',
        customerPhone: '11955556666',
        startsAt: startsAt.toISOString(),
      }),
      supertest(app).post(url).send({
        serviceId: service.id,
        collaboratorId: collaborator2.id,
        customerName: 'Colab B',
        customerPhone: '11977778888',
        startsAt: startsAt.toISOString(),
      }),
    ])

    expect(results.filter((r) => r.status === 201).length).toBe(2)
  })
})
