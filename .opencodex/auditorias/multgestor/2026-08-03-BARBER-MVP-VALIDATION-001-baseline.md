# BARBER-MVP-VALIDATION-001 — Relatório de Baseline (Fases 0–2)

- **Data:** 2026-08-03
- **Missão:** BARBER-MVP-VALIDATION-001 (baseline do MVP Barber)
- **Escopo executado:** Fase 0 (gates), Fase 1 (fluxos + dependências), Fase 2 (baselines)
- **Modo:** somente leitura de evidências + instalação de dependências + execução de testes/migrations no banco de **teste local**. Nenhuma correção implementada.

---

## 1. Gate de Git (Passo 1)

| Item | Valor |
|---|---|
| Branch anterior | `docs/sec-booking-rls-001` |
| Stash criado | `stash@{0}` — `On docs/sec-booking-rls-001: wip antes da BARBER-MVP-VALIDATION-001` |
| Referência do stash | `stash@{0}` (preservado; não removido) |
| Branch atual | `test/barber-mvp-completo` |
| SHA-base | `b4b338e93e9c9bf5eb530de3861f5c0bfe2b6917` |
| Commit-base | `b4b338e Merge pull request #88 from JoeGestorpro/docs/fechamento-consolidacao-001` |
| Working tree inicial | **SUJO** (17 rastreados modificados + 9 untracked) → resolvido via stash autorizado |
| Working tree final | **LIMPO** (`git status --short` vazio) |

> O stash preserva as alterações preexistentes da branch `docs/sec-booking-rls-001`. Não foram commitadas, nem restauradas, nem apagadas nesta missão.

---

## 2. Gate de Banco (Passo 2) — identificação mascarada

**Banco de teste confirmado (único banco usado em toda a missão):**

| Atributo | Valor |
|---|---|
| Variável de conexão usada | `TEST_DATABASE_URL` (lida de `backend/.env.test`) |
| Host | `localhost` |
| Porta | `5432` |
| Banco | `multgestor_test` |
| Provedor | PostgreSQL nativo (não-Supabase) |
| Versão | 17.10 |
| NODE_ENV | `test` |
| Produção? | **Não.** Nenhuma conexão a projeto Supabase foi tentada ou estabelecida. |

**Prova da guarda (fail-before-connect):** o runner de migrations em `--strict` **sem** `MIGRATION_DATABASE_URL` falha com `[migrate] falha — codigo=STRICT_REQUIRES_DEDICATED` (exit 1) **antes** de qualquer conexão — mesmo com `backend/.env` (PROD) carregado. Produção é inalcançável por acidente.

> **Nota de segurança (credenciais):** usuário/senha/URL completa **nunca** foram impressos. Refs de projeto Supabase abaixo são identificadores públicos já expostos pela própria guarda em erro — não são segredos.

### ⚠️ Achado crítico — divergência de project ref (requer confirmação humana)

- O arquivo `backend/.env` (PROD) aponta `DATABASE_URL` e `APP_RUNTIME_URL` para o pooler `aws-1-sa-east-1.pooler.supabase.com:6543` de um projeto Supabase cujo ref é **`mfayajizbkqkcbhqmean`**.
- A guarda de teste (`tests/jest.setup.js` e `tests/helpers/test-db.js`) reconhece como produção conhecida o ref **`fjxqvohrnnxgqeaimdup`** — **ref diferente**.
- O shell da máquina também possui `DATABASE_URL` persistente (herdada do perfil Windows) com o mesmo ref `mfayajizbkqkcbhqmean`.
- **Nenhum** dos dois é o ref de teste aprovado (`ofyznjgfeqyadaeghtpc`). Ambos foram tratados como **off-limits** (default-deny) durante a missão.

**Implicação:** existe uma divergência entre o ref usado pelos arquivos de ambiente e o ref listado como "produção" no código. O humano deve confirmar qual é o projeto de produção real e atualizar `KNOWN_PRODUCTION_SUPABASE_REFS` (e, se for o caso, o `.env`) em conformidade. A default-deny ainda protege contra ambos, mas a lista "produção conhecida" está desatualizada ou o `.env` aponta para projeto errado.

---

## 3. Mapa dos fluxos atuais (Passo 3)

### 3.1 Documentos de fluxo (`.opencodex/projetos/multgestor/mapas/flows/`)

| Fluxo | Progresso | Criticidade | Estado / gaps documentados |
|---|---|---|---|
| fluxo-agendamento-publico.md | 60% | alta | `bloqueia_producao`; `POST /public/:slug/appointments` sem teste em prod; sem E2E |
| fluxo-login-cadastro.md | 70% | — | XSS hardening feito; reset de senha **não testado** |
| fluxo-onboarding-cliente.md | 50% | alta | fluxo parcialmente implementado |
| fluxo-pagamento.md | 40% | — | webhooks billing existem; **sem E2E** |
| fluxo-whatsapp.md | 25% | — | **BLOQUEADO**; divergência mock vs Meta Cloud API |
| fluxo-backup-restore.md | 70% | crítica | dump diário ativo; **B2 inativo** (flag 0) |

### 3.2 Inventário de rotas (`backend/src/routes/`, 12 arquivos)

- **auth.routes.js** — register, login (barber/master), first-access/validate+set-password, set-password, forgot-password, reset-password, me, refresh, logout. Rate limits em login/register/rotas sensíveis.
- **barber.routes.js** (~110 rotas) — booking público (`/public/:slug/*`), me, company (theme/onboarding/profile/plan/branding/settings/pin), dashboard, services, suppliers, products, fridge-items, collaborators (+avatars/permissions), advances, settlements, appointments (agenda), customers (+CRM/history/notes/packages/loyalty), financial (summary/dre/by-payment/by-collaborator), wallet, deposit-config, sales, schedule-blocks, working-hours, availability, crm, packages, loyalty, cash (open/pre-close/close/reopen/history/weekly/monthly). Protegido por `authMiddleware + requireBarberAdminAuth + requireCompany + requireBarberModule` + `requirePlanFeature`/`requireActivePlan` em rotas de feature.
- **barber-ai.routes.js**, **booking-auth.routes.js**, **client.routes.js**, **integration.routes.js**, **internal.routes.js**, **master.routes.js**, **public-auth.routes.js**, **public-booking.routes.js**, **webhooks.routes.js** — demais superfícies (não lidas em detalhe nesta baseline; o inventário de endpoints específicos fica para a Fase 3).
- **clima.routes.js** — protegido por `authMiddleware + requireTenantAdminAuth + requireCompany + requireClimaModule`; CRUD de profissionais/serviços/appointments + availability.

---

## 4. Dependências (Passo 4) — `npm ci`

| Diretório | Resultado | Vulnerabilidades reportadas |
|---|---|---|
| `backend/` | 517 packages adicionados, audit 518 | 1 low, 1 high |
| `frontend/` | 236 packages adicionados, audit 237 | 1 low, 9 high |
| `tools/e2e/` | **Não instalado** — diretório não existe nesta branch (estava `untracked` e foi preservado no stash) | gap registrado |

**Lockfiles:** `git status --short` vazio imediatamente após os dois `npm ci` → **`package-lock.json` e `package.json` NÃO foram modificados** ✓ (correção nº 5/9 atendida).

---

## 5. Frontend — Lint e Build (Passo 5)

| Etapa | Resultado |
|---|---|
| `npm run lint` | **0 errors, 45 warnings** (0 erros, 45 avisos — passa) |
| `npm run build` | **✓ sucesso em 6.84s** (Vite/Rolldown); aviso de chunk `es6-*.js` 525 kB > 500 kB (não bloqueante) |
| Artefatos | `dist/` é gitignored — working tree permaneceu limpo |

---

## 6. Baseline unitário (Passo 6)

### Run A — invocação padrão (`npm run test:unit`, sem override de env)
- **Resultado:** `Test Suites: 54 failed, 54 total` — **0 testes executados**.
- **Causa raiz:** o shell da máquina exporta `DATABASE_URL` apontando para o pooler Supabase de ref `mfayajizbkqkcbhqmean` (ref desconhecido). A guarda default-deny de `tests/jest.setup.js` bloqueia no carregamento, antes de qualquer teste.
- **Interpretação:** artefato de **ambiente** (variável persistente da máquina), não falha de código.

### Run B — env estilo CI (`TEST_DATABASE_URL`+`DATABASE_URL` = `localhost:5432/multgestor_test`, `NODE_ENV=test`)
- **Resultado:** `Test Suites: 1 failed, 53 passed, 54 total` — `Tests: 2 failed, 772 passed, 774 total`. Tempo 24.3s.
- **Falhas (2), em `tests/unit/test-db.test.js`:** testes da guarda `Database Production Protection` (linhas 21–37) que setam `process.env.DATABASE_URL` para uma URL com `supabase.co`/`production` e esperam `guardAgainstProduction()` lançar. Eles **não removem** `process.env.TEST_DATABASE_URL`, e a guarda lê `TEST_DATABASE_URL || DATABASE_URL` — com `TEST_DATABASE_URL` presente (localhost), a guarda usa localhost e **não lança**. Bug real de isolamento de teste: falham quando `TEST_DATABASE_URL` está setada (i.e., no CI / local com `.env.test`).

---

## 7. Baseline de integração (Passo 7) — 3 variantes

Mesma env do Run B unit (banco local de teste). Resultados:

| Variante | Comando | Suites (pass/skip/fail) | Testes (pass/skip/fail) | Tempo | Observação |
|---|---|---|---|---|---|
| (a) Serial | `--runInBand` | 11 pass, 1 skip, 1 fail (12/13) | **142 / 9 / 15** | 30.3s | aviso "Jest did not exit…" (open handles) |
| (b) 50% workers | `--maxWorkers=50%` | 11 pass, 1 skip, 1 fail (12/13) | **143 / 9 / 14** | 16.9s | "A worker process has failed to exit gracefully… force exited" |
| (c) Paralelo padrão | (default) | 11 pass, 1 skip, 1 fail (12/13) | **143 / 9 / 14** | 20.9s | idem (b) |

**Notas:**
- **13 suites de integração**; 1 suíte **skipped** (provável guarda condicional "requires TEST_DATABASE_URL").
- **Todas as falhas estão em `tests/integration/tenant-isolation-rls.test.js`** — testes de RLS `WITH CHECK` que esperam **bloqueio** de INSERT/UPDATE cross-tenant (`barber_services`, `barber_collaborators`, `booking_customers`), mas o INSERT/UPDATE **foi aceito** (rowCount 1).
- **Flakiness observada:** 15 falhas no serial vs 14 no paralelo — um teste do conjunto RLS passa/persiste de forma dependente de ordem/concorrência.
- **Causa provável (a validar na Fase 3):** os grants do `app_runtime` (`runtime_role_grants.sql`) **só são aplicados no Passo 8**, **depois** da integração (ordem obrigatória da missão). As políticas RLS/`WITH CHECK` para a role `app_runtime` podem não estar efetivas no momento dos testes — ou pode haver gap real de RLS. **Não é possível atribuir definitivamente nesta baseline.**

---

## 8. Migrations (Passo 8) — repetições

### 8.1 Estado real inicial (consulta read-only — não presumido)
- Banco confirmado: `current_database() = multgestor_test` (PostgreSQL 17.10).
- `schema_migrations` **antes:** `{total: 32, first: 20251231_000, last: 20260708_031}`.
- **A suposição "031 pendente" era FALSA** — as 32 migrations já estavam aplicadas no banco de teste.
- Role `app_runtime`: presente, `rolbypassrls = false` ✓.
- Grants de `app_runtime` em `public` antes: **232** (contagem em `information_schema.role_table_grants`).

### 8.2 Grants (Passo 8.3)
- Aplicado `src/database/runtime_role_grants.sql` (GRANTs + ALTER DEFAULT PRIVILEGES, idempotente) no banco de teste confirmado `multgestor_test` — OK.

### 8.3 Execuções do runner (Passos 8.4–8.6)
> Usado `node scripts/run-migrations.js --strict` diretamente (padrão sancionado), pois `npm run migrate:prod` é bloqueado pelo classificador de segurança do ambiente. `MIGRATION_DATABASE_URL` = URL local de teste de `backend/.env.test`; `NODE_ENV=test`.

| Execução | Pendentes | Resultado |
|---|---|---|
| 1ª | 0 | todas as 32 `[skip]` (já aplicadas); "todas as migrations aplicadas com sucesso" |
| 2ª (idempotência) | 0 | sucesso, all-skip |
| 3ª (repetição) | 0 | sucesso, all-skip |
| 4ª (repetição) | 0 | sucesso, all-skip |

### 8.4 Estado final (Passo 8.7)
- `schema_migrations` **depois:** `{total: 32, first: 20251231_000, last: 20260708_031}` — **inalterado**.
- Versões duplicadas: **nenhuma**.
- Colunas reais de `schema_migrations`: `version, name, applied_at, duration_ms` (não há coluna `success`).

---

## 9. Open handles / travamentos

- **Jest (integração):** em todas as 3 variantes houve aviso de teardown incompleto — "Jest did not exit one second after the test run has completed" (serial) e "A worker process has failed to exit gracefully and has been force exited" (50%/paralelo). Há **leak de recursos assíncronos/pool** na suíte de integração.
- **Frontend build:** sem travamentos; apenas aviso de chunk grande.

---

## 10. Gaps técnicos identificados

| # | Gap | Severidade | Classificação |
|---|---|---|---|
| G1 | Divergência de project ref: `.env`/shell usam `mfayajizbkqkcbhqmean`; guarda trata `fjxqvohrnnxgqeaimdup` como produção. Requer confirmação humana e atualização de `KNOWN_PRODUCTION_SUPABASE_REFS` e/ou `.env`. | **P0** | Segurança |
| G2 | `DATABASE_URL` persistente no shell da máquina aponta para pooler Supabase desconhecido → quebra `npm run test:unit` e qualquer script sem override de env. | **P1** | Ambiente |
| G3 | 14–15 falhas RLS `WITH CHECK` cross-tenant em `tenant-isolation-rls.test.js` (INSERT/UPDATE aceito). Atribuição pendente: setup de grants/políticas no banco de teste vs furo real de RLS. | **P0 (verificar)** | Segurança |
| G4 | 2 testes unitários da guarda (`test-db.test.js`) falham quando `TEST_DATABASE_URL` está setada — isolamento incompleto (não removem a variável). | **P1** | Testes |
| G5 | Leak/teardown incompleto no Jest de integração (open handles; worker force-exit). | **P1** | Testes |
| G6 | Frontend lint: 45 warnings; build: 1 chunk >500 kB. | P2 | Qualidade |
| G7 | `tools/e2e` indisponível nesta branch (stashado) — **suite E2E não rodou** nesta baseline. | P2 | Cobertura |
| G8 | Vulnerabilidades npm: backend 1 high; frontend 9 high (1 low). | P2 | Segurança de dependências |
| G9 | Fluxos com dívida documentada: whatsapp **bloqueado** (mock vs Meta Cloud API), pagamento sem E2E, agendamento público sem teste em prod. | P2 | Produto |
| G10 | Variação de falhas RLS entre serial (15) e paralelo (14) — dependência de ordem/concorrência. | P2 | Testes |

---

## 11. Arquivos alterados

**Ao final da missão, o working tree está LIMPO exceto pelo presente relatório.** Nenhum código produtivo, migration, configuração, lockfile ou arquivo de aplicação foi alterado ou permanece alterado.

- Criado: `.opencodex/auditorias/multgestor/2026-08-03-BARBER-MVP-VALIDATION-001-baseline.md` (este arquivo — único permitido).
- Stash preservado: `stash@{0}` (alterações preexistentes de `docs/sec-booking-rls-001`).

---

## 12. Recomendação para a Fase 3

**Ordem de prioridade proposta (sujeita a autorização humana):**

1. **P0 — Segurança:** resolver **G1** (confirmar o project ref de produção real — `mfayajizbkqkcbhqmean` vs `fjxqvohrnnxgqeaimdup` — e alinhar guardas + `.env`). Nada disso deve ser feito sem confirmação explícita.
2. **P0 — Segurança:** investigar **G3** (RLS `WITH CHECK` cross-tenant). Primeiro reproduzir com grants aplicados **antes** dos testes (reordenar/executar `runtime_role_grants.sql` antes da suíte RLS) para descartar causa de setup; se o INSERT/UPDATE ainda for aceito, é **furo real de isolamento de tenant** e exige correção urgente.
3. **P1 — Testes:** corrigir **G4** (isolar `TEST_DATABASE_URL` nos 2 testes da guarda) e **G5** (teardown/leak do Jest).
4. **P1 — Ambiente:** recomendar remover/neutralizar a `DATABASE_URL` persistente do perfil da máquina (G2) para que execuções locais não dependam de override manual.
5. **P2:** triar vulnerabilidades npm (G8), dívidas de fluxo (G9) e planejar a suite E2E assim que `tools/e2e` for restaurado (G7).
6. Registrar em `docs/research/` ou backlog as lições: divergência de ref, dependência de ordem grants×RLS, e o fato de o banco de teste já estar 100% migrado (32/32).

**Pré-requisito de infraestrutura p/ Fase 3:** confirmar qual dos refs Supabase é o de produção real **antes** de qualquer missão que toque guardas de banco.

---

FIM — Fases 0–2 concluídas; parado antes da Fase 3.
