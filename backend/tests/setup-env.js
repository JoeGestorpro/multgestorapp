// tests/setup-env.js
// Configuração de ambiente executada ANTES de qualquer teste importar módulos
// Define variáveis de ambiente para testes de integração

process.env.TEST_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5433/multgestor_test';
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.APP_RUNTIME_URL = 'postgresql://app_runtime:app_runtime@localhost:5433/multgestor_test';
process.env.ADMIN_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5433/multgestor_test';
process.env.MIGRATION_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5433/multgestor_test';

console.log('[setup-env] TEST_DATABASE_URL configurado:', process.env.TEST_DATABASE_URL);