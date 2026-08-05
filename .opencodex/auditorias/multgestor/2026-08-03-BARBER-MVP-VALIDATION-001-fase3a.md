# BARBER-MVP-VALIDATION-001 · Fase 3A — Correções Core: identidade de ambientes, RLS, guardas, teardown

- **Missão:** BARBER-MVP-VALIDATION-001
- **Fase:** 3A (etapas 1–3 da diretriz Core×Nicho)
- **Data:** 2026-08-03 (execução) / 2026-08-04 (consolidação)
- **Branch:** `test/barber-mvp-completo`
- **SHA-base:** `b4b338e93e9c9bf5eb530de3861f5c0bfe2b6917`
- **Autor:** Claude Code + humano (validação/autorização)
- **Escopo autorizado:** somente Fase 3A. Nenhuma funcionalidade do MVP (dupla reserva, idempotência do booking, WhatsApp, venda, comissão, caixa/financeiro) foi iniciada — são etapas 4–10 da diretriz, para a Fase 3B.

---

## 0. Resumo executivo

Fase 3A corrigiu os dois **P0** de ambiente que bloqueavam a validação do MVP barber, com base na diretriz **Core×Nicho** (problema reutilizável → Core; específico → módulo Barber). **Nenhuma migration foi criada** e **nenhuma escrita tocou produção**.

| Achado | Tipo | Causa-raiz | Correção | Localização |
|---|---|---|---|---|
| **G1** | Identidade | Guardas tratavam `fjxqvohrnnxgqeaimdup` como produção; produção real é `mfayajizbkqkcbhqmean` | Guarda default-deny: produção sempre bloqueada, phantom removido, refs desconhecidos bloqueados | Core (`tests/helpers/db-guard.js`) |
| **G3** | RLS | `runtimePool` sem `APP_RUNTIME_URL` caía em superuser `postgres`, que ignora RLS | Gate obrigatório de `APP_RUNTIME_URL` + grants + teardown | Core (teste RLS) |
| **G4** | Guardas unit | Testes de bloqueio não apagavam `TEST_DATABASE_URL` | Limpar env nas fixtures de teste + testes de neutralização | Core (`test-db.test.js`) |
| **G5** | Open handles | Pools/Redis/worker do pino mantêm handles | `shutdownInfrastructure()` + desativar transport do pino em test | Core (`infrastructure.js`) |

---

## 1. Identidade de ambientes (G1) — provada

Fonte confiável: **MCP Supabase `list_projects`** (confirmed humanamente).

| Project ref | Nome | Região | Status | Classificação |
|---|---|---|---|---|
| `mfayajizbkqkcbhqmean` | `multgestorv2` | sa-east-1 | ACTIVE | **PRODUÇÃO** |
| `fjxqvohrnnxgqeaimdup` | `multgestor-restore-test` | us-east-2 | INACTIVE | NÃO produção (rótulo antigo da guarda) |
| `unozmgbhohicrtykeakv` | `multgestor.v2` | sa-east-1 | INACTIVE | Legado |
| `ofyznjgfeqyadaeghtpc` | (não existe) | — | — | Phantom — removido da allowlist |
| Render (produção usada pelo backend) | — | — | env não legível via MCP | **NÃO CONFIRMADO** |

**Comportamento final (default-deny):** localhost/Postgres não-Supabase permitido; `mfayajizbkqkcbhqmean` **bloqueado sempre**; qualquer ref remoto desconhecido/inativo bloqueado; nenhum ref remoto aprovado (`APPROVED_TEST_SUPABASE_REFS = []`).

**Prova runtime:** URL pooler de produção em qualquer variável (DATABASE_URL, TEST_DATABASE_URL, APP_RUNTIME_URL, ADMIN_DATABASE_URL) → `FATAL: ... project ref 'mfayajizbkqkcbhqmean' é o projeto de produção do MultGestor — nunca utilizável em testes` (URL redactada). Teste de bloqueio no `test-db.test.js`.

---

## 2. Causa-raiz de G3 (RLS cross-tenant) — provada por reprodução

**Gate de ouro (exigência do usuário):** a reprodução com `APP_RUNTIME_URL=app_runtime` foi executada **antes** de qualquer modificação no teste ou criação de migration.

### 2.1 Reprodução (teste NÃO modificado)

```bash
TEST_DATABASE_URL='postgres://postgres:postgres@localhost:5432/multgestor_test'
DATABASE_URL='.../multgestor_test'
ADMIN_DATABASE_URL='.../multgestor_test'
APP_RUNTIME_URL='postgres://app_runtime:app_runtime@localhost:5432/multgestor_test'
NODE_ENV=test npx jest tests/integration/tenant-isolation-rls.test.js --runInBand
```

**Resultado: 34/34 verdes** (Test Suites: 1 passed; Tests: 34 passed).

**Evidência da role usada:** `CONN_OK {"user":"app_runtime","session_user":"app_runtime","rolbypassrls":false,"db":"multgestor_test"}`; `rowsecurity=true` em `barber_services`/`barber_collaborators`/`booking_customers`; 1 policy `tenant_isolation` (cmd ALL) por tabela; `GRANTS_APP_RUNTIME 232`; políticas com **USING sem WITH CHECK explícito**.

### 2.2 Atribuição

**Setup failure, NÃO policy gap.** A linha `runtimePool = new Pool({ connectionString: APP_RUNTIME_URL || TEST_DATABASE_URL })` fazia, sem `APP_RUNTIME_URL` local, o runtimePool usar `TEST_DATABASE_URL` = usuário `postgres` (**superuser**, `rolbypassrls=true`) → RLS não se aplica a superuser → INSERT/UPDATE cross-tenant aceito. CI (`ci.yml:113`) seta `APP_RUNTIME_URL=app_runtime` → CI passava.

**Políticas estavam corretas.** Em Postgres, política sem `WITH CHECK` explícito usa o `USING` como check para INSERT/UPDATE. A reprodução com a role `app_runtime` (NOBYPASSRLS) confirma o comportamento esperado. **Nenhuma migration de política é necessária** (item 8 do plano NÃO foi acionado).

### 2.3 Correção (após a reprodução)

- `beforeAll` **exige** `APP_RUNTIME_URL` (lança mensagem clara; sem fallback silencioso para `TEST_DATABASE_URL`).
- Valida `APP_RUNTIME_URL` e `ADMIN_DATABASE_URL||DATABASE_URL` via `assertAllowedDatabaseUrl` (default-deny).
- `applyRuntimeRoleGrants(adminPool)` antes dos testes — espelha `ci.yml:97-103` (role `app_runtime` NOBYPASSRLS + `src/database/runtime_role_grants.sql`).
- Removidos os fallbacks `|| TEST_DATABASE_URL` e branches de skip mortos.
- Teste de regressão (linhas ~757-808) mantido: `current_user='app_runtime'` e `pg_has_role('app_runtime','member')` — prova que a conexão usa a role NOBYPASSRLS.

**Prova do gate:** sem `APP_RUNTIME_URL` → `FATAL: APP_RUNTIME_URL não configurada...`. Com `APP_RUNTIME_URL`=produção → `FATAL: ... project ref 'mfayajizbkqkcbhqmean'...`.

---

## 3. Guardas unit (G4) — corrigidas

- Testes de bloqueio agora **apagam** `TEST_DATABASE_URL` (e `APP_RUNTIME_URL`/`ADMIN_DATABASE_URL`), além de `SUPABASE_TEST_ALLOW`.
- Teste de produção → ref `mfayajizbkqkcbhqmean`.
- Teste do phantom → invertido para "blocks the removed test project ref" (default-deny).
- Novos testes de `neutralizePersistentEnv()`: (a) `TEST_DATABASE_URL` local + `DATABASE_URL`=produção → sobrescreve e não lança; (b) sem `TEST_DATABASE_URL` → não altera e guarda lança (default-deny intacto).

---

## 4. Open handles (G5) — resolvidos

Causa-raiz: pools `pool`/`poolTenant` de `src/config/database.js` (criados no require) e o worker do pino-pretty (`thread-stream`) mantêm handles abertos (`WORKER`, `MESSAGEPORT`), forçando Jest a force-exit.

Correções:
- **Novo** `tests/helpers/infrastructure.js`: `shutdownInfrastructure()` idempotente (`database.end()`, `poolTenant.end()`, `redis.disconnect()`).
- `afterAll(shutdownInfrastructure)` nos 6 arquivos que carregam esses módulos: `gate0-als-context-leak`, `gate0-pool-paths`, `gate0-runtime-check`, `fase-c-integration`, `refresh-token-rotation`, `tenant-isolation-rls`.
- **Logger** (`src/shared/core/logger/index.js`): desativa transport threaded em `NODE_ENV=test` (jest.setup já força `test` + `LOG_LEVEL=silent`) — evita o worker na raiz, sem risco de fechar stream de processo.

> Nota de arquitetura: `shutdownInfrastructure()` é um padrão **reutilizável do Core** (a diretriz). Fechar o worker do pino via `worker.terminate()` foi descartado — dispara erro não tratado (`Error: the worker thread exited`).

---

## 5. Validação obrigatória — resultados (6 comandos)

Env CI-equivalente local: `TEST_DATABASE_URL`/`DATABASE_URL`/`ADMIN_DATABASE_URL`=`postgres://postgres:postgres@localhost:5432/multgestor_test`; `APP_RUNTIME_URL`=`postgres://app_runtime:app_runtime@localhost:5432/multgestor_test`; `NODE_ENV=test`. **Sem `REDIS_URL`** (Redis não instalado localmente; definir criaria open handle).

| # | Comando | Resultado |
|---|---|---|
| 1 | `npm run test:unit -- --runInBand` | **777 passed / 0 fail** (54 suites) |
| 2 | `npx jest tests/integration/tenant-isolation-rls.test.js --runInBand` | **34 passed / 0 fail** |
| 3 | `npm run test:integration -- --runInBand` | **166 passed / 0 fail** (13 suites) |
| 4 | `npm run test:integration -- --maxWorkers=50%` | **166 passed / 0 fail** |
| 5 | `npm run test:integration` | **166 passed / 0 fail** |
| 6 | `npx jest .../tenant-isolation-rls.test.js --detectOpenHandles --runInBand` | **34 passed; 0 open handles** |

Critérios atendidos: unit **777+ / 0 fail** (baseline 772/2 corrigidos + novos); integração sem falhas RLS; **sem** avisos de open-handles/force-exit; **nenhum** `--forceExit`/skip/retry/timeout adicionado.

---

## 6. Tabelas/políticas afetadas

**Nenhuma migration criada.** Tabelas cujas políticas foram **verificadas** (já estavam corretas): `barber_services`, `barber_collaborators`, `booking_customers` (1 policy `tenant_isolation` ALL por tabela, USING como WITH CHECK). `companies` e `users` também cobertas pela suíte RLS (34 testes).

---

## 7. Commits (por causa-raiz comprovada)

| Commit | Conteúdo |
|---|---|
| `1cb626c` | Guarda de banco única — produção real + neutralização de env persistente (Passo 1: G1+G4) |
| `ff97df2` | RLS — gate `APP_RUNTIME_URL` obrigatório no teste de isolamento (Passo 3: G3) |
| `905b6ba` | Teardown de infra — fecha pools/Redis e desativa transport do pino em test (Passo 4: G5) |
| *(pendente)* | Relatório Fase 3A + baseline (Passo 6) |

**PR:** a ser aberto **sem merge** (branch `test/barber-mvp-completo`).

---

## 8. Prova de que produção não foi tocada

- Nenhum comando conectou a `mfayajizbkqkcbhqmean` (guard default-deny cobre DATABASE_URL/TEST_DATABASE_URL/APP_RUNTIME_URL/ADMIN_DATABASE_URL).
- Nenhuma migration foi executada em qualquer ambiente.
- `backend/.env` (produção) **não** foi alterado (apenas `backend/.env.example`, documentação).
- Todas as operações de banco ocorreram em `localhost:5432/multgestor_test`.

---

## 9. Migrations criadas

**Nenhuma.** (Esperado — reprodução verde; item 8 do plano não acionado.)

---

## 10. Recomendação Fase 3B

Com os dois P0 de ambiente resolvidos e a suíte RLS/teardown estável, a validação pode avançar para a **Fase 3B**, mantendo o mesmo rigor:

1. **Dupla reserva** (Core? verificar reutilização) — corrida em slots sobrepostos.
2. **Idempotência do booking** — token de idempotência no POST público.
3. **WhatsApp** — remetente de lembrete com a infra de outbox existente.
4. **Financeiro** — venda, comissão, caixa.

Para cada etapa, aplicar a classificação Core×Nicho e os padrões reutilizáveis já consolidados (`assertTenantIsolation`, `startInfrastructure`/`shutdownInfrastructure`, `sendNotificationOnce`).

---

FIM — Fase 3A concluída; parado antes da Fase 3B (dupla reserva, idempotência, WhatsApp e financeiro).
