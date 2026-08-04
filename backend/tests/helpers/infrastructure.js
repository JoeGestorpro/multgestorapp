// tests/helpers/infrastructure.js
// Ciclo de vida de infraestrutura para testes (Core).
//
// Resolve o leak de teardown (G5): alguns testes carregam módulos de infra
// que abrem handles persistentes — o pool e o poolTenant de src/config/database.js
// (criados no require) e o singleton Redis de src/shared/core/cache/redis-client.js.
// Sem encerramento, o Jest reporta "open handles" / worker force-exit.
//
// Sobre o logger: o worker do pino (thread-stream / pino-pretty) NÃO é fechado
// aqui. A correção é preventiva — src/shared/core/logger/index.js não usa
// transport threaded em NODE_ENV=test, então nenhum worker é criado (fechar o
// stream de outra forma, ex.: process.stdout, seria perigoso).
//
// Uso: afterAll(shutdownInfrastructure) nas suítes que carregam esses módulos.
// Idempotente: pode ser chamado mais de uma vez sem efeito colateral.

async function startInfrastructure() {
  // Garante que os módulos de infra (pools, redis) existam no processo.
  // O require é cacheado; chamar de novo é inócuo.
  const database = require('../../src/config/database');
  require('../../src/shared/core/cache/redis-client');
  return database;
}

async function shutdownInfrastructure() {
  let database = null;
  try {
    database = require('../../src/config/database');
  } catch (_) {
    // Módulo não carregado neste processo — nada a encerrar.
  }

  if (database) {
    try {
      await database.end();
    } catch (_) {
      // Pool já encerrado ou nunca conectou — ignore.
    }
    try {
      await database.poolTenant.end();
    } catch (_) {
      // Idem.
    }
  }

  try {
    const redis = require('../../src/shared/core/cache/redis-client');
    if (redis && typeof redis.disconnect === 'function') {
      redis.disconnect();
    }
  } catch (_) {
    // Redis não carregado — nada a encerrar.
  }

  // NOTA: o worker do pino não é fechado aqui — em NODE_ENV=test ele nem existe
  // (o logger desativa o transport threaded). Ver header deste arquivo.
}

module.exports = {
  startInfrastructure,
  shutdownInfrastructure,
};
