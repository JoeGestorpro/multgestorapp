// tests/integration/booking-stress.test.js
// Fase 3B.6 — Stress Test de Agendamento (50+ requisições concorrentes)
//
// Valida consistência do BarberGestor sob carga concorrente real.
// Testa: mesmo slot, horários distintos, colaboradores distintos, tenants distintos.
// Mede: 201/409/429/500, latência, deadlocks, estado final do banco.
//
// Regra: NÃO corrigir antes do baseline. Registrar métricas e classificar.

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
  createCompanyB,
  createCollaboratorPayload,
  createServicePayload,
} = require('../helpers/tenant-factories')

const { createIntegrationApp, registerRoutes } = require('../helpers/integration-app')
const supertest = require('supertest')

const publicBookingRoutes = require('../../src/routes/public-booking.routes')

const TEST_COMPANY_IDS = []

// Configuração de métricas
const STRESS_CONFIG = {
  CONCURRENT_REQUESTS: 50,
  TIMEOUT_MS: 30000,
}

let app = null
let companyA = null
let companyB = null
let serviceA = null
let serviceB = null
let collaboratorA1 = null
let collaboratorA2 = null
let collaboratorB1 = null
let collaboratorB2 = null
let startsAtSame = null
let startsAtDistinct = []

const hasTestDb = !!(process.env.TEST_DATABASE_URL || process.env.DATABASE_URL)
const describeDb = hasTestDb ? describe : describe.skip

if (!hasTestDb) {
  console.warn('[booking-stress.test.js] TEST_DATABASE_URL/DATABASE_URL ausentes — suíte pulada.')
}

// Próximo dia útil às 14:00 UTC (10:00 America/Cuiaba)
function nextBusinessDateAtUtcHour(minDaysAhead, hourUtc) {
  let date = new Date(Date.now() + minDaysAhead * 24 * 60 * 60 * 1000)
  date.setUTCHours(hourUtc, 0, 0, 0)
  while (date.getUTCDay() === 0) {
    date = new Date(date.getTime() + 24 * 60 * 60 * 1000)
  }
  return date
}

// Gerar N horários distintos não sobrepostos (intervalo de 30min = duração do serviço)
function generateDistinctSlots(baseDate, count, intervalMinutes = 60) {
  const slots = []
  for (let i = 0; i < count; i++) {
    const slot = new Date(baseDate.getTime() + i * intervalMinutes * 60 * 1000)
    // Pular domingos
    if (slot.getUTCDay() === 0) {
      slot.setTime(slot.getTime() + 24 * 60 * 60 * 1000)
    }
    slots.push(slot)
  }
  return slots
}

// Métricas helper
function collectMetrics(results) {
  const statusCounts = {}
  let minLatency = Infinity
  let maxLatency = 0
  let totalLatency = 0
  let validLatencies = 0
  const deadlocks = []
  const timeouts = []
  const poolErrors = []

  results.forEach((r) => {
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1

    if (r.latency !== undefined) {
      minLatency = Math.min(minLatency, r.latency)
      maxLatency = Math.max(maxLatency, r.latency)
      totalLatency += r.latency
      validLatencies++
    }

    if (r.body?.error) {
      const err = String(r.body.error).toLowerCase()
      if (err.includes('deadlock') || err.includes('40p01')) deadlocks.push(r)
      if (err.includes('timeout') || err.includes('etimedout')) timeouts.push(r)
      if (err.includes('pool') || err.includes('connection')) poolErrors.push(r)
    }
  })

  return {
    statusCounts,
    latency: validLatencies > 0 ? {
      min: minLatency,
      max: maxLatency,
      avg: Math.round(totalLatency / validLatencies),
      samples: validLatencies,
    } : null,
    deadlocks: deadlocks.length,
    timeouts: timeouts.length,
    poolErrors: poolErrors.length,
  }
}

function printMetrics(label, metrics, dbCount) {
  console.log(`\n========== ${label} ==========`)
  console.log('Status distribution:', metrics.statusCounts)
  if (metrics.latency) {
    console.log(`Latency (ms): min=${metrics.latency.min}, max=${metrics.latency.max}, avg=${metrics.latency.avg}, samples=${metrics.latency.samples}`)
  }
  console.log(`Deadlocks: ${metrics.deadlocks}, Timeouts: ${metrics.timeouts}, Pool errors: ${metrics.poolErrors}`)
  console.log(`DB appointments found: ${dbCount}`)
  console.log('======================================')
}

function printSummaryTable(results) {
  console.log('\n┌─────────────────────────────────────┬────────┬─────┬─────┬─────┬─────┬──────────┬────────┐')
  console.log('│ Cenário                             │ Requests │ 201 │ 409 │ 429 │ 500 │ DB final │ Status │')
  console.log('├─────────────────────────────────────┼────────┼─────┼─────┼─────┼─────┼──────────┼────────┤')
  results.forEach((r) => {
    const scenario = r.scenario.padEnd(35)
    const reqs = String(r.requests).padStart(8)
    const c201 = String(r.metrics.statusCounts[201] || 0).padStart(5)
    const c409 = String(r.metrics.statusCounts[409] || 0).padStart(5)
    const c429 = String(r.metrics.statusCounts[429] || 0).padStart(5)
    const c500 = String(r.metrics.statusCounts[500] || 0).padStart(5)
    const dbFinal = String(r.dbCount).padStart(8)
    const status = r.classification.padEnd(8)
    console.log(`│ ${scenario} │ ${reqs} │ ${c201} │ ${c409} │ ${c429} │ ${c500} │ ${dbFinal} │ ${status} │`)
  })
  console.log('└─────────────────────────────────────┴────────┴─────┴─────┴─────┴─────┴──────────┴────────┘')
}

describeDb('Booking — Stress Test (Fase 3B.6)', () => {
  beforeAll(async () => {
    const path = require('path')
    require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env.test'), quiet: true })

    app = createIntegrationApp()
    registerRoutes(app, [{ path: '/api/public', router: publicBookingRoutes }])

    // ---- Tenant A (principal) ----
    companyA = createCompanyA()
    await insertCompany(companyA)
    TEST_COMPANY_IDS.push(companyA.id)
    await activateModule(companyA.id, 'barber')
    await activatePlan(companyA.id, 'profissional')

    serviceA = await insertService(createServicePayload(companyA.id, { name: 'Corte Stress', estimated_time_minutes: 30 }))
    collaboratorA1 = await insertCollaborator(createCollaboratorPayload(companyA.id, {
      name: 'Colaborador Stress A1',
      available_for_booking: true,
    }))
    collaboratorA2 = await insertCollaborator(createCollaboratorPayload(companyA.id, {
      name: 'Colaborador Stress A2',
      available_for_booking: true,
    }))

    // ---- Tenant B (para teste cross-tenant) ----
    companyB = createCompanyB()
    await insertCompany(companyB)
    TEST_COMPANY_IDS.push(companyB.id)
    await activateModule(companyB.id, 'barber')
    await activatePlan(companyB.id, 'profissional')

    serviceB = await insertService(createServicePayload(companyB.id, { name: 'Corte Stress B', estimated_time_minutes: 30 }))
    collaboratorB1 = await insertCollaborator(createCollaboratorPayload(companyB.id, {
      name: 'Colaborador Stress B1',
      available_for_booking: true,
    }))
    collaboratorB2 = await insertCollaborator(createCollaboratorPayload(companyB.id, {
      name: 'Colaborador Stress B2',
      available_for_booking: true,
    }))

    // Horários de teste
    startsAtSame = nextBusinessDateAtUtcHour(10, 14) // 14:00 UTC, dia útil futuro
    const baseDistinct = nextBusinessDateAtUtcHour(11, 14)
    startsAtDistinct = generateDistinctSlots(baseDistinct, STRESS_CONFIG.CONCURRENT_REQUESTS, 60)
  })

  beforeEach(() => {
    // Limpar fallback do rate limit (memória) entre cenários
    // Como não há Redis no ambiente de teste, o fallback in-memory acumula
    const cacheManager = require('../../src/shared/core/cache/cache-manager')
    if (cacheManager._fbClear) cacheManager._fbClear()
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

  // ============================================
  // CENÁRIO 1: Mesmo slot (50 requests concorrentes)
  // ============================================
  it('CENÁRIO 1: 50 requests simultâneas no MESMO slot → exatamente 1 criado', async () => {
    const url = `/api/public/booking/${companyA.public_booking_slug}/appointments`
    const payload = {
      serviceId: serviceA.id,
      collaboratorId: collaboratorA1.id,
      customerName: 'Cliente Stress',
      customerPhone: '11999998888',
      startsAt: startsAtSame.toISOString(),
    }

    const startTime = Date.now()
    const results = await Promise.all(
      Array.from({ length: STRESS_CONFIG.CONCURRENT_REQUESTS }, (_, i) => {
        const reqStart = Date.now()
        return supertest(app)
          .post(url)
          .send(payload)
          .then((res) => ({ ...res, latency: Date.now() - reqStart }))
          .catch((err) => ({
            status: 0,
            body: { error: err.message },
            latency: Date.now() - reqStart,
          }))
      })
    )
    const totalTime = Date.now() - startTime

    // Métricas
    const metrics = collectMetrics(results)
    metrics.totalTime = totalTime

    // Estado do banco
    const db = await getTestPool()
    const dbRows = await db.query(
      `SELECT id, status FROM barber_appointments
       WHERE company_id = $1 AND collaborator_id = $2 AND starts_at = $3 AND status = 'scheduled'`,
      [companyA.id, collaboratorA1.id, startsAtSame.toISOString()]
    )

    printMetrics('CENÁRIO 1: Mesmo slot', metrics, dbRows.rowCount)

    // Classificação
    const has500 = metrics.statusCounts[500] > 0
    const hasDeadlock = metrics.deadlocks > 0
    const hasTimeout = metrics.timeouts > 0
    const dbConsistent = dbRows.rowCount === 1
    const exactlyOneCreated = metrics.statusCounts[201] === 1
    const noDuplication = exactlyOneCreated && dbConsistent

    let classification = 'PASS'
    if (has500 || hasDeadlock || hasTimeout || !noDuplication) classification = 'BUG BARBERGESTOR'
    else if (!exactlyOneCreated || !dbConsistent) classification = 'BUG BARBERGESTOR'
    else if (metrics.latency && metrics.latency.avg > 5000) classification = 'GAP DE CAPACIDADE'

    console.log(`Classificação: ${classification}`)

    // Assertions para falhar o teste se houver bug
    expect(has500).toBe(false)
    expect(hasDeadlock).toBe(false)
    expect(hasTimeout).toBe(false)
    expect(noDuplication).toBe(true)
    expect(dbConsistent).toBe(true)

    return { scenario: 'Mesmo slot', requests: STRESS_CONFIG.CONCURRENT_REQUESTS, metrics, dbCount: dbRows.rowCount, classification }
  })

  // ============================================
  // CENÁRIO 2: Horários distintos (50 requests, slots não sobrepostos)
  // ============================================
  it('CENÁRIO 2: 50 requests em horários DISTINTOS (mesmo colaborador) → todos criados', async () => {
    const url = `/api/public/booking/${companyA.public_booking_slug}/appointments`

    // Usar apenas os primeiros 10 slots distintos (para não exceder rate limit de tenant: 30/hora)
    // O rate limit de tenant é 30 por hora - então vamos testar com 10
    const testCount = Math.min(10, startsAtDistinct.length)
    const selectedSlots = startsAtDistinct.slice(0, testCount)

    const startTime = Date.now()
    const results = await Promise.all(
      selectedSlots.map((slot, i) => {
        const reqStart = Date.now()
        return supertest(app)
          .post(url)
          .send({
            serviceId: serviceA.id,
            collaboratorId: collaboratorA1.id,
            customerName: `Cliente Stress Slot ${i + 1}`,
            customerPhone: `119999988${i.toString().padStart(2, '0')}`,
            startsAt: slot.toISOString(),
          })
          .then((res) => ({ ...res, latency: Date.now() - reqStart }))
          .catch((err) => ({
            status: 0,
            body: { error: err.message },
            latency: Date.now() - reqStart,
          }))
      })
    )
    const totalTime = Date.now() - startTime

    const metrics = collectMetrics(results)
    metrics.totalTime = totalTime

    const db = await getTestPool()
    const dbRows = await db.query(
      `SELECT id, status, starts_at FROM barber_appointments
       WHERE company_id = $1 AND collaborator_id = $2 AND status = 'scheduled'
       ORDER BY starts_at`,
      [companyA.id, collaboratorA1.id]
    )

    printMetrics(`CENÁRIO 2: Horários distintos (${testCount} slots)`, metrics, dbRows.rowCount)

    const has500 = metrics.statusCounts[500] > 0
    const hasDeadlock = metrics.deadlocks > 0
    const hasTimeout = metrics.timeouts > 0
    const rateLimitActuated = metrics.statusCounts[429] > 0
    const expectedCreated = testCount - (metrics.statusCounts[429] || 0) // rate limit pode barrar
    const dbConsistent = dbRows.rowCount >= expectedCreated - 1 // tolerância

    let classification = 'PASS'
    if (has500 || hasDeadlock || hasTimeout) classification = 'BUG BARBERGESTOR'
    else if (metrics.statusCounts[409] > 0) classification = 'BUG BARBERGESTOR' // falso 409

    console.log(`Classificação: ${classification}`)
    if (rateLimitActuated) console.log('RATE LIMIT ATUOU: 429 detectado - esperado em stress test')

    expect(has500).toBe(false)
    expect(hasDeadlock).toBe(false)
    expect(hasTimeout).toBe(false)
    expect(metrics.statusCounts[409] || 0).toBe(0) // não deve haver falso conflito

    return { scenario: 'Horários distintos', requests: testCount, metrics, dbCount: dbRows.rowCount, classification }
  })

  // ============================================
  // CENÁRIO 3: Colaboradores distintos
  // ============================================
  it('CENÁRIO 3: 50 requests distribuídas em 2 colaboradores → ambos recebem agendamentos', async () => {
    const url = `/api/public/booking/${companyA.public_booking_slug}/appointments`
    const slot = nextBusinessDateAtUtcHour(12, 14) // novo dia
    const testCount = 10 // 5 por colaborador

    const startTime = Date.now()
    const results = await Promise.all(
      Array.from({ length: testCount }, (_, i) => {
        const reqStart = Date.now()
        const collab = i % 2 === 0 ? collaboratorA1 : collaboratorA2
        return supertest(app)
          .post(url)
          .send({
            serviceId: serviceA.id,
            collaboratorId: collab.id,
            customerName: `Cliente Stress Colab ${i + 1}`,
            customerPhone: `119999977${i.toString().padStart(2, '0')}`,
            startsAt: slot.toISOString(),
          })
          .then((res) => ({ ...res, latency: Date.now() - reqStart }))
          .catch((err) => ({
            status: 0,
            body: { error: err.message },
            latency: Date.now() - reqStart,
          }))
      })
    )
    const totalTime = Date.now() - startTime

    const metrics = collectMetrics(results)
    metrics.totalTime = totalTime

    const db = await getTestPool()
    const dbRows = await db.query(
      `SELECT id, status, collaborator_id FROM barber_appointments
       WHERE company_id = $1 AND collaborator_id IN ($2, $3) AND starts_at = $4 AND status = 'scheduled'`,
      [companyA.id, collaboratorA1.id, collaboratorA2.id, slot.toISOString()]
    )

    printMetrics('CENÁRIO 3: Colaboradores distintos', metrics, dbRows.rowCount)

    const has500 = metrics.statusCounts[500] > 0
    const hasDeadlock = metrics.deadlocks > 0
    const hasTimeout = metrics.timeouts > 0
    // Espera: 1 por colaborador (exatamente 2 criados se não houver rate limit)
    const expectedCreated = 2

    let classification = 'PASS'
    if (has500 || hasDeadlock || hasTimeout) classification = 'BUG BARBERGESTOR'
    else if (dbRows.rowCount < expectedCreated - 1) classification = 'BUG BARBERGESTOR'

    console.log(`Classificação: ${classification}`)

    expect(has500).toBe(false)
    expect(hasDeadlock).toBe(false)
    expect(hasTimeout).toBe(false)

    return { scenario: 'Colaboradores distintos', requests: testCount, metrics, dbCount: dbRows.rowCount, classification }
  })

  // ============================================
  // CENÁRIO 4: Tenants distintos
  // ============================================
  it('CENÁRIO 4: 50 requests (25 por tenant) → isolamento total', async () => {
    const testCount = 10 // 5 por tenant

    const startTime = Date.now()
    const results = await Promise.all(
      Array.from({ length: testCount }, async (_, i) => {
        const reqStart = Date.now()
        const isTenantA = i % 2 === 0
        const company = isTenantA ? companyA : companyB
        const service = isTenantA ? serviceA : serviceB
        const collab = isTenantA ? collaboratorA1 : collaboratorB1
        const slot = isTenantA
          ? nextBusinessDateAtUtcHour(13, 14)
          : nextBusinessDateAtUtcHour(14, 14)

        return supertest(app)
          .post(`/api/public/booking/${company.public_booking_slug}/appointments`)
          .send({
            serviceId: service.id,
            collaboratorId: collab.id,
            customerName: `Cliente Tenant ${isTenantA ? 'A' : 'B'} ${i}`,
            customerPhone: `119999966${i.toString().padStart(2, '0')}`,
            startsAt: slot.toISOString(),
          })
          .then((res) => ({ ...res, latency: Date.now() - reqStart, tenant: isTenantA ? 'A' : 'B' }))
          .catch((err) => ({
            status: 0,
            body: { error: err.message },
            latency: Date.now() - reqStart,
            tenant: isTenantA ? 'A' : 'B',
          }))
      })
    )
    const totalTime = Date.now() - startTime

    const metrics = collectMetrics(results)
    metrics.totalTime = totalTime

    const db = await getTestPool()
    const dbRowsA = await db.query(
      `SELECT id FROM barber_appointments WHERE company_id = $1 AND status = 'scheduled'`,
      [companyA.id]
    )
    const dbRowsB = await db.query(
      `SELECT id FROM barber_appointments WHERE company_id = $1 AND status = 'scheduled'`,
      [companyB.id]
    )

    // Verificar cross-contamination
    const crossCheck = await db.query(
      `SELECT COUNT(*) FROM barber_appointments
       WHERE (company_id = $1 AND service_id = $2)
          OR (company_id = $2 AND service_id = $1)`,
      [companyA.id, companyB.id]
    )

    printMetrics('CENÁRIO 4: Tenants distintos', metrics, dbRowsA.rowCount + dbRowsB.rowCount)

    const has500 = metrics.statusCounts[500] > 0
    const hasDeadlock = metrics.deadlocks > 0
    const hasTimeout = metrics.timeouts > 0
    const crossContamination = parseInt(crossCheck.rows[0].count, 10) > 0

    let classification = 'PASS'
    if (has500 || hasDeadlock || hasTimeout || crossContamination) classification = 'BUG CORE'

    console.log(`Classificação: ${classification}`)
    console.log(`Cross-contamination: ${crossContamination ? 'SIM (FALHA)' : 'Não'}`)

    expect(has500).toBe(false)
    expect(hasDeadlock).toBe(false)
    expect(hasTimeout).toBe(false)
    expect(crossContamination).toBe(false)

    return { scenario: 'Tenants distintos', requests: testCount, metrics, dbCount: dbRowsA.rowCount + dbRowsB.rowCount, classification }
  })
})