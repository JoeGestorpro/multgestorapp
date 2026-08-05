// Garante que o logger fique silencioso em todos os testes
process.env.LOG_LEVEL = 'silent';
process.env.NODE_ENV  = 'test';

// Guarda de banco para testes — fonte única de proteção (ver db-guard.js).
// A ordem importa:
//   1) neutralizePersistentEnv() anula uma DATABASE_URL persistente do shell
//      (que pode apontar para o pooler de produção) sempre que um
//      TEST_DATABASE_URL local e aprovado estiver configurado.
//   2) assertTestDatabaseAllowed() bloqueia URLs desautorizadas (produção,
//      refs Supabase desconhecidos). Sem URL configurada (unit tests sem
//      banco), não bloqueia nada.
const {
  neutralizePersistentEnv,
  assertTestDatabaseAllowed,
} = require('./helpers/db-guard');

neutralizePersistentEnv();
assertTestDatabaseAllowed();
