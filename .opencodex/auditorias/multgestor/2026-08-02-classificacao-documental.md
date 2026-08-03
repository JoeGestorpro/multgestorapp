---
tipo: auditoria
projeto: MultGestor
escopo: classificacao-documental
data: 2026-08-02
atualizado_por: MISSÃO AUTÔNOMA COM GATES — PR 3
status: concluido
regra: "Nenhum documento foi deletado ou movido. Apenas classificação + tratamento dos PRs antigos #68/#69."
---

# 📋 Classificação Documental — MultGestor (2026-08-02)

> **Escopo:** inventário + classificação de **toda a documentação** do repositório (`.opencodex/**`, `docs/**`, `*.md` raiz). **Nenhum documento deletado.**
> **Rótulos:** `ACTIVE` · `REFERENCE` · `SUPERSEDED` · `DRAFT` · `GENERATED` · `UNKNOWN` (mesma taxonomia da [política de arquivamento](../../../docs/archive/README.md)).
> **Base:** `main` em `fbfd2fe` (após PR #77). Missão executada no worktree `C:\MultGestor-pr3`, branch `docs/classificacao-documental`.
> **Fontes consultadas:** estrutura de diretórios, frontmatter, primeiras linhas, READMEs/index, `docs/archive/README.md`, PRs #68/#69 (via gh), `queue/backlog.md` (KNOWLEDGE-002).

---

## 1. Resumo executivo

| Métrica | Valor |
|---|---|
| Total de arquivos `.md` inventariados | **~850** |
| `ACTIVE` (documentação vigente) | maioria das pastas de autoridade (`.opencodex/` raiz, `rules/`, `docs/`, `.agent/`) |
| `REFERENCE` (consulta histórica) | `auditorias/`, `brain/plans`, `.opencode/plans`, `docs/runbooks` antigos |
| `SUPERSEDED` (substituído) | `HOME.md`, `chatJoe.md` (redirects), `_inbox/antigos/*` (5), ADR-007 |
| `DRAFT` (não oficial) | `DESIGN.md`, `PLAN.md`, `create-agenda-publica.md`, `create-atendimentos.md`, specs CORE-BOOKING-001 do PR #69 |
| `GENERATED` | nenhum identificado como regenerável por script (todos os `.md` são mantidos manualmente) |
| `UNKNOWN` | `_inbox/revisar/*` (8) — requerem revisão humana |

**Achados críticos (detalhados na §5):** 4 docs com mojibake (KNOWLEDGE-002), 2 arquivos vazios, referências quebradas a `ADR-008` e a `.opencodex/brain/project-state.md`, e índice `_inbox/revisar/README.md` com links canônicos que não existem.

---

## 2. Método

1. **Inventário:** listagem recursiva de `.md`/`.canvas`/`.txt` por diretório (via PowerShell/read-only).
2. **Classificação:** leitura de frontmatter + primeiras linhas + READMEs/index de cada área; aplicação dos 6 rótulos.
3. **Tratamento de PRs antigos:** análise via `gh pr view 68/69` (mergeable, checks, files) + comparação com o estado em `main`.
4. **Regra da missão:** **nada é deletado ou movido** neste PR — a classificação alimenta o **PR 4** (arquivamento) e o **PR 5** (auditoria de ferramentas).
5. **Fora de escopo:** mojibake (KNOWLEDGE-002), código executável, secrets, deploy.

---

## 3. Classificação por área

### 3.1 Raiz do repositório (8 arquivos)

| Documento | Classificação | Observação |
|---|---|---|
| `README.md` | **ACTIVE** | Porta de entrada humana. |
| `AGENTS.md` | **ACTIVE** | Regras fixas para agentes de IA. |
| `CLAUDE.md` | **ACTIVE** | Regras fixas para Claude Code. |
| `CURRENT-STATE.md` | **ACTIVE** | Índice operacional (hierarquia de fontes atualizada no PR #77). |
| `DESIGN.md` | **DRAFT** | Design "Stripi Inspired" (`version: alpha`) — rascunho de identidade visual. |
| `PLAN.md` | **DRAFT** | Brainstorm da agenda pública premium. |
| `create-agenda-publica.md` | **DRAFT** | Ideia de missão (baseada no PLAN.md). |
| `create-atendimentos.md` | **DRAFT** | Ideia de missão (nova tela de atendimentos). |

### 3.2 `.opencodex/` — raiz (25 arquivos)

| Documento | Classificação | Observação |
|---|---|---|
| `00-HOME.md` | **ACTIVE** | Porta de entrada do Knowledge OS. |
| `01-MAPA-GERAL.md` | **ACTIVE** | Mapa físico do `.opencodex/`. |
| `02-COMO-USAR.md` | **ACTIVE** | Guia de navegação/colocação. |
| `02-ESTADO-REAL-DO-PROJETO.md` | **ACTIVE** | Estado real detalhado (KNOWLEDGE-001). |
| `PROJECT-SNAPSHOT.md` | **ACTIVE** | Snapshot de uma página (KNOWLEDGE-001). |
| `ATLAS.md` | **ACTIVE** | Atlas Engineering OS. ⚠️ **mojibake** (KNOWLEDGE-002). |
| `Backend - Índice.md` | **ACTIVE** | Índice. |
| `Banco de Dados - Índice.md` | **ACTIVE** | Índice. |
| `BarberGestor - HOME.md` | **ACTIVE** | HOME da vertical BarberGestor. |
| `Base de Conhecimento.md` | **ACTIVE** | Conhecimento técnico permanente. |
| `Billing e Pagamentos - Índice.md` | **ACTIVE** | Índice. |
| `chatJoe.md` | **SUPERSEDED** | Redirect para `chatJoe/README` (alvo existe — válido). |
| `CONVENCOES.md` | **ACTIVE** | Regras da casa. |
| `Deploy e Produção - Índice.md` | **ACTIVE** | Índice. |
| `Diário do Projeto.md` | **ACTIVE** | Registro cronológico. ⚠️ **mojibake** (KNOWLEDGE-002). |
| `FLUXOS.md` | **ACTIVE** | Navegação por situação. ⚠️ **mojibake** (KNOWLEDGE-002). |
| `Frontend - Índice.md` | **ACTIVE** | Índice. |
| `GLOSSARIO.md` | **ACTIVE** | Glossário PT-BR. |
| `Governanca-Documental.md` | **ACTIVE** | Regras de governança documental. |
| `HOME.md` | **SUPERSEDED** | Redirect para `00-HOME` (alvo existe — válido). |
| `MAPA-DAS-PASTAS.md` | **ACTIVE** | Inventário do OpenCodex. |
| `MultCriativos - HOME.md` | **ACTIVE** | Projeto mencionado nas preferências do Joe; sem docs dedicados ainda. |
| `Segundo Cérebro.md` | **ACTIVE** | Pensamento em andamento. |
| `Segurança - Índice.md` | **ACTIVE** | Índice. |

### 3.3 `.opencodex/` — subpastas (classificação por diretório)

| Pasta | Classificação | Observação |
|---|---|---|
| `rules/` (4) | **ACTIVE** | Regras operacionais vinculantes (`constitution-knowledge-os`, `route-protection-abuse-control`, `auditor-flow`, `event-contracts`). |
| `decisoes/` (7) | **ACTIVE** | Decisões D-015..D-017, `DECISION-GRAPH`, `decisoes-arquiteturais`; `MODELO-DECISAO` e `visao-geral` = REFERENCE (template/índice). |
| `brain/` (5) | **REFERENCE** | `fila-de-implementacao` + `plans/*` — planos de missão já executados (histórico). |
| `areas/` (58) | **ACTIVE/REFERENCE** | `governanca`, `operacao` (runbooks, ops, instruções humanas), `produto-roadmap` (visão, mercado, digital-twin, feature-genome, prds), `seguranca`. |
| `projetos/multgestor/` topo (34) | **ACTIVE** | `constituicao` (OFICIAL VINCULANTE), `indice`, `visao-geral`, `arquitetura`, `banco`, `backend`, `frontend`, `deploy`, `ci-cd`, `infra`, `seguranca`, `rls`, `rate-limit`, `eventos`, `integracoes`, `observabilidade`, `performance`, `saude`, `plataforma`, `capacidades`, `dna`, `memoria`, `grafo-conhecimento`, `knowledge-os`, `mapa-dependencias`, `confianca-contexto`, `armazenamento`, `trabalhadores`, `painel-executivo`, `status-atual`, `status-dinamico`, `inicio`, `execucao-producao`. ⚠️ `matriz-consolidacao-core` = **ACTIVE** com **mojibake grave** (451 ocorrências — KNOWLEDGE-002). |
| `projetos/multgestor/arquitetura-canonica/` (11) | **ACTIVE** | Arquitetura canônica do Core (00-LEIA-PRIMEIRO → 10). Consolidada na KNOWLEDGE-001. |
| `projetos/multgestor/mapas/` (58) | **ACTIVE/REFERENCE** | Mapas por capacidade/core/flows/infra/nichos/seguranca + `decisions/` (ADRs). **ADR-007 = SUPERSEDED** (referencia ADR-008 que NÃO existe em main — achado §5.1). |
| `projetos/multgestor/roadmap/` (4) | **REFERENCE** | `00-MAPA-MESTRE`, `capacidades`, `ROADMAP-MESTRE-2026`, `ROADMAP-AUDITORIA-ATUAL` — planos/estado estratégico. |
| `projetos/multgestor/living-os/` (16) | **ACTIVE** | Living Operating System (00-05, decisoes, gates, riscos, scorecards). |
| `projetos/multgestor/agentes/` (13) | **ACTIVE** | Definições de agentes do projeto. |
| `projetos/multgestor/incidentes/` (9) | **ACTIVE/REFERENCE** | INC-001..005, MODELO, SEC-DATABASE-TLS-001, visao-geral. |
| `projetos/multgestor/historico/` (2) | **ACTIVE** | `implementacao-log`, `linha-do-tempo`. |
| `projetos/multgestor/nichos/` (7) | **ACTIVE** | Visão geral por nicho (academy, auto, barber, clima, fiscal, pet) + índice. |
| `auditorias/` (26) | **REFERENCE** | Relatórios de auditoria (joefelipe-agent 3 + multgestor 23). Histórico. |
| `queue/` (7) | **ACTIVE** | `backlog` (KNOWLEDGE-002), `current-task`, `next-task`, `completed-task(s)`; `archive/` (2) = REFERENCE. |
| `prompts/` (16) | **REFERENCE** | Prompts de execução por área + `LEIA-ANTES-DE-EXECUTAR`. |
| `chatJoe/` (10+) | **ACTIVE** | Sub-sistema chatJoe (README, roteador, estado-atual, missoes, skillgate, agentes, memoria, executor, compactacoes, skills). |
| `Nichos/` (6) | **ACTIVE** | Instrutor gerador de nichos + templates. |
| `automation/` (2) | **ACTIVE** | `autopilot-policy`, `command-allowlist`. |
| `ops/` (1) | **ACTIVE** | `playbooks`. |
| `agents/` (1) | **ACTIVE** | `joefelipe-agent`. |
| `templates/` (1) | **ACTIVE** | `preflight-check`. |
| `maps/` (1) | **ACTIVE** | `MAPA-MULTGESTOR-CORE`. |
| `living-os/` (1) | **ACTIVE** | `riscos-ativos`. |
| `handoff/` (6) | **REFERENCE** | `context-pack` — pacotes de contexto de handoff. |
| `_inbox/antigos/` (6) | **SUPERSEDED** | `brain-00-HOME`, `brain-README`, `state-project-state`, `state-project-state-v2` + **2 vazios (0 bytes)**. Candidatos a arquivamento no PR 4. |
| `_inbox/revisar/` (8) | **UNKNOWN** | Requerem revisão humana (ver §5.5). |

### 3.4 `docs/` — raiz (15 arquivos)

| Documento | Classificação | Observação |
|---|---|---|
| `README.md` | **ACTIVE** | Mapa da documentação pública. |
| `architecture-decisions.md` | **ACTIVE** | ADR consolidado — OFICIAL VINCULANTE. |
| `capabilities-map.md` | **ACTIVE** | Mapa de capabilities — OFICIAL VIVO. |
| `CI_CD.md` | **ACTIVE** | Pipelines CI/CD. |
| `DEPLOY_CHECKLIST.md` | **ACTIVE** | Checklist de deploy. |
| `DOMAIN_EVENTS_CATALOG.md` | **ACTIVE** | Catálogo de eventos de domínio. |
| `event-bus-architecture.md` | **REFERENCE** | OFICIAL VINCULANTE **PLANEJADO** — arquitetura futura, não implementada. |
| `lessons-learned.md` | **ACTIVE** | Lições aprendidas — OFICIAL VINCULANTE. |
| `mcp-governance.md` | **ACTIVE** | Governança MCP — OFICIAL VINCULANTE. |
| `MULTGESTOR_CORE_HISTORY.md` | **ACTIVE** | Linha do tempo do Core — OFICIAL VIVO. |
| `PLATFORM_ARCHITECTURE.md` | **ACTIVE** | Arquitetura da plataforma — documento vivo. |
| `SECURITY-TENANT-ISOLATION.md` | **ACTIVE** | Diagnóstico RLS corrigido. |
| `shared-kernel-implementation.md` | **ACTIVE** | Roadmap de execução C-01 Shared Kernel — OFICIAL VINCULANTE. |
| `AUDIT_REPORT.md` | **REFERENCE** | Auditoria operacional de maio/2026 (reconciliada Gate 4). |

### 3.5 `docs/` — subpastas

| Pasta | Classificação | Observação |
|---|---|---|
| `core/runtime-map.md` | **ACTIVE** | Mapa de runtime. |
| `runbooks/` (13) | **ACTIVE/REFERENCE** | `release-safety-gate`, `fase-1-estabilizacao`, `fase-a/b/c`, `runtime-role-*`, `migration-031`, `billing-capability`, `whatsapp-meta-integration`, `backup-restore-check`, `abacatepay-provider`, `prompt-orchestration-flow`. Fases a/b/c = REFERENCE (executadas); demais ACTIVE. |
| `frontend/` (6) | **ACTIVE** | Design system, tokens, layout, screen patterns, ui catalog, ux principles. |
| `archive/` (2) | **ACTIVE** | Política de arquivamento + índice (PR 1). |
| `superpowers/plans/` (1) | **REFERENCE** | Probe OPS-MIGRATIONS-03D — histórico. |

### 3.6 `.opencode/` (40 arquivos)

| Pasta | Classificação | Observação |
|---|---|---|
| `command/` (4) | **ACTIVE** | Slash commands (`abacatepay`, `audit-task`, `complete-task`, `next-task`). |
| `rules/` (1) | **ACTIVE** | `auto-queue-runner`. |
| `plans/` (35) | **REFERENCE** | Planos de missão/consolidação (GATE-0..6, MISSAO-0A..0E, separação 14-commits, etc.) — histórico de execução. |

> Nota: `.opencode/` é pasta de tooling do executor OpenCode (ponto de entrada `.opencode/` raiz). A classificação detalhada de `plans/` como `GENERATED` vs `REFERENCE` pode ser refinada no PR 5.

### 3.7 `.agent/` (253 arquivos)

| Pasta | Classificação | Observação |
|---|---|---|
| `ARCHITECTURE.md`, `INDEX.md` | **ACTIVE** | Topo do `.agent/`. |
| `agents/` (25) | **ACTIVE** | Definições de agentes (backend, security, qa, product, etc.). |
| `context/` (12) | **ACTIVE** | Contexto do projeto (arquitetura, regras, stack, roadmap). |
| `memory/` (8) | **ACTIVE** | Memória do agente (current-state, decisions, next-actions, rules). |
| `system/` (4) | **ACTIVE** | Sistemas automáticos (audit, task decomposition, memory updater, feature state). |
| `workflows/` (17) | **ACTIVE** | Workflows (plan, create, debug, deploy, migrate, smoke-test, etc.). |
| `skills/` (1) | **ACTIVE** | `doc`. |
| `rules/` (1) | **ACTIVE** | `GEMINI`. |

### 3.8 `living-os/` (6 arquivos)

| Documento | Classificação | Observação |
|---|---|---|
| `living-os/ai/*` (6) | **REFERENCE/ACTIVE** | `joefelipe-agent-execution-core`, `joefelipe-llm-core`, `joefelipe-mission-builder`, `joefelipe-prompt-generator`, `prd-joefelipe-v0.1`, `roadmap-joefelipe-agent` — docs do agente JoeFelipe (projeto paralelo). |

### 3.9 Fora do escopo documental

`backend/`, `frontend/`, `tools/`, `scripts/`, `ops/`, `.github/`, `package*.json`, `render.yaml` — **código/ferramentas**, não documentação. Auditar no **PR 5** (ferramentas).

---

## 4. Tratamento dos PRs antigos #68/#69 (NÃO mesclados)

### 4.1 PR #68 — `docs(adr): formalizar DOMAIN-002 com auditoria completa (ADR-008)`

- **Head:** `docs/adr-008-booking-engine-formalizacao` · **Base:** `main` · **Estado:** OPEN · **Merge:** CONFLICTING
- **Arquivos (5, todos `.opencodex/`):** auditoria domain-002, ADR-007 (alterado), ADR-008 (novo), `matriz-consolidacao-core.md`, `00-MAPA-MESTRE`.
- **Conteúdo:** formaliza ADR-008 ("rebaixar Booking Engine, 168/215 = 78%"), audita DOMAIN-002, atualiza ADR-007 e a matriz.

**Análise de gate (Missão Autônoma com Gates):** ❌ **CONFLITO** com `main` (ADR-007 em main foi marcado `SUPERSEDED` pelo PR #74, com nota KNOWLEDGE-001; o #68 altera o mesmo ADR-007) + o #68 toca `matriz-consolidacao-core.md` (mojibake). **NÃO mergear** (gate 2 falha).

**Classificação do conteúdo:**
- `ADR-008-booking-engine-formalizacao.md` → **REFERENCE** (decisão já implementada em produção via PR #67 + reposicionada pelo ADR-009 em main). O arquivo formal não está em main; a decisão vigente está capturada pelo **ADR-009**.
- Auditoria `2026-07-20-domain-002-booking-engine.md` → **REFERENCE** (relatório de auditoria).
- Alterações a ADR-007/matriz/mapa-mestre → **REFERENCE** (sobreposição com SUPERSEDED e mojibake).

**Decisão:** manter **aberto** ou **fechar com justificativa** (decisão humana). A missão recomenda: o ADR-008 é formalmente referenciado por ADR-007 e ADR-009 em main (§5.1) — a resolução ideal é o humano decidir entre (a) fechar #68 aceitando o link quebrado, ou (b) após o KNOWLEDGE-002 corrigir a matriz, reabrir/mergear seletivamente só o ADR-008. **Nenhuma ação tomada nesta missão.**

### 4.2 PR #69 — `docs(core): definir Booking Capability do MultGestor Core (CORE-BOOKING-001)`

- **Head:** `docs/core-booking-001-capability` · **Base:** branch do PR #68 (chained) · **Estado:** OPEN · **Merge:** UNSTABLE (**1 check FAILURE**)
- **Arquivos (8, todos `.opencodex/`):** 6 docs em `core/booking/`, auditoria de conclusão, reconciliação da matriz.
- **Conteúdo:** especifica a Booking Capability genérica do Core (capability-spec, invariants, contracts, core-adapter-boundary, test-strategy, transition-map), baseada no reposicionamento do ADR-009.

**Análise de gate:** ❌ **CHECK VERMELHO** (1 failure) + **base conflitante** (chained no #68, que é CONFLICTING). **NÃO mergear** (gates 1 e 2 falham).

**Classificação do conteúdo:**
- `core/booking/CORE-BOOKING-001-*.md` (6) → **DRAFT** (spec de capacidade genérica **futura** — Booking Capability ainda não implementada; o BarberGestor é o primeiro consumidor, não o dono).
- Auditoria `2026-07-20-core-booking-001-conclusao.md` → **REFERENCE**.
- Reconciliação da matriz → **REFERENCE** (sobreposição com mojibake).

**Decisão:** manter **aberto** ou **fechar com justificativa** (decisão humana). A missão recomenda: o conteúdo é de alta qualidade e referencia o ADR-009 (em main), mas está chained num PR conflitante + dependente de matriz corrompida — o **merge exige primeiro** resolver #68 e a KNOWLEDGE-002. **Nenhuma ação tomada nesta missão.**

### 4.3 Resumo do tratamento

| PR | Gate de merge | Decisão da missão | Ação tomada |
|---|---|---|---|
| #68 (ADR-008) | ❌ CONFLITO + mojibake | **NÃO mergear** | Classificado REFERENCE; documentado; aguarda decisão humana |
| #69 (CORE-BOOKING-001) | ❌ Check vermelho + chained no #68 | **NÃO mergear** | Classificado DRAFT; documentado; aguarda decisão humana |

---

## 5. Achados (problemas encontrados)

### 5.1 🔴 Referência quebrada a `ADR-008` (em `main`)

- `ADR-007` (em main) tem frontmatter `substituido_por: [ADR-008-booking-engine-formalizacao, ADR-009-booking-engine-reposicionamento-estrategico]` — mas **ADR-008 NÃO existe em main** (só no PR #68).
- `ADR-009` (em main) diz "Complementa ADR-008" — mesma referência quebrada.
- **Impacto:** leitores de ADR-007/ADR-009 não encontram o ADR-008. **Resolução:** decisão humana sobre #68 (§4.1).

### 5.2 🟠 4 docs com mojibake (KNOWLEDGE-002 — fora do escopo desta missão)

| Arquivo | Ocorrências mojibake | Severidade |
|---|---|---|
| `.opencodex/projetos/multgestor/matriz-consolidacao-core.md` | **451** (triple-encoding) | grave |
| `.opencodex/FLUXOS.md` | 20 | média |
| `.opencodex/ATLAS.md` | 13 | média |
| `.opencodex/Diário do Projeto.md` | 6 | leve |

**Regra da missão:** NÃO corrigir aqui. Card no backlog: `KNOWLEDGE-002` (status `ready`, `unblock_condition`: decisão humana de prioridade). Não arquivar (são canônicos e ativos).

### 5.3 🟠 2 arquivos vazios (0 bytes)

- `.opencodex/_inbox/antigos/duplicatas/roadmap-roadmap/ROADMAP-MESTRE-MULTGESTOR-2026.md`
- `.opencodex/_inbox/antigos/triagem/joefelipe-personal-operating-agent.md`

**Recomendação:** candidatos a arquivar no PR 4 (sem conteúdo — não há o que preservar além da localização). Substituto: não aplicável (vazios).

> ✅ **Resolvido em 2026-08-03 (Fase 5):** os 2 vazios foram **arquivados** em `docs/archive/opencodex/_inbox/antigos/duplicatas/roadmap-roadmap/` e `docs/archive/opencodex/_inbox/antigos/triagem/` (vazios, 0 bytes — sem conteúdo a substituir) + stub no caminho original + registro no [`ARCHIVE-INDEX.md`](../../../docs/archive/ARCHIVE-INDEX.md) (padrão PR 4). Localização preservada. Ver decisão #6 resolvida em [[2026-08-consolidacao-documental]].

### 5.4 🟠 `.opencodex/_inbox/antigos/*` (5) — OBSOLETOS com referência quebrada

- `state-project-state.md` / `state-project-state-v2.md`: marcados `⛔ OBSOLETO desde 2026-06-07`, substituídos por `.opencodex/brain/project-state.md` — **que NÃO existe mais** (brain reorganizado na KNOWLEDGE-001). Substituto real hoje: `PROJECT-SNAPSHOT.md` + `02-ESTADO-REAL-DO-PROJETO.md`.
- `brain-00-HOME.md` / `brain-README.md`: Knowledge OS 3.0 antigo, base `.opencodex/brain/` (não existe mais). Substituto real: `00-HOME.md` + `.opencodex/projetos/multgestor/indice.md`.

**Recomendação:** candidatos a arquivar no PR 4, registrando substituto real.

### 5.5 🟡 `.opencodex/_inbox/revisar/*` (8) — requerem revisão humana

| Arquivo | Tamanho | Observação |
|---|---|---|
| `README.md` | 1.6 KB | Índice da Lessons Library V2 — referencia `[[licoes-aprendidas]]`, `[[incidents/README]]`, `[[lessons/TEMPLATE-LESSON]]`, `[[linha-do-tempo]]` como "fontes canônicas", mas **nenhuma existe fora do `_inbox`** (a única `licoes-aprendidas.md` está no próprio `_inbox/revisar`). Links provavelmente quebrados. |
| `2026-06-26-audit-completo.md` | 17 KB | Auditoria de 2026-06-26 — histórico. |
| `constitution-knowledge-os.md` | 153 B | **Stub de redirect** válido para `rules/constitution-knowledge-os` (existe). |
| `indice-arquivo-agente.md` | 3.5 KB | Índice de `.agent/` (histórico). |
| `L-11-knowledge-os-scope-creep.md` | 2 KB | Lição L-11 (concluída). |
| `licoes-aprendidas.md` | 5 KB | Lessons Learned (duplicada de `docs/lessons-learned.md`?). |
| `modelo-licao.md` | 825 B | Template de lição. |
| `regras-cerebro-visao-geral.md` | 1 KB | Índice de regras do brain. |

**Recomendação:** decisão humana no PR 4: arquivar (com substituto) ou manter em `_inbox` para triagem. `constitution-knowledge-os.md` (stub) → arquivar com substituto `rules/constitution-knowledge-os`.

> ✅ **Resolvido em 2026-08-03:** os 7 docs (README, audit-completo, L-11, indice-arquivo-agente, licoes-aprendidas, modelo-licao, regras-cerebro-visao-geral) foram **arquivados** em `docs/archive/opencodex/_inbox/revisar/` com substituto + stub no caminho original + registro no [`ARCHIVE-INDEX.md`](../../../docs/archive/ARCHIVE-INDEX.md) (padrão PR 4). `_inbox/revisar/` foi liquidado (restam apenas stubs). Ver decisão #5 resolvida em [[2026-08-consolidacao-documental]].

### 5.6 🟡 Duplicidade `licoes-aprendidas`

- `docs/lessons-learned.md` (ACTIVE, OFICIAL VINCULANTE) **vs** `.opencodex/_inbox/revisar/licoes-aprendidas.md` (5 KB) — provável duplicata. Classificar e arquivar uma delas no PR 4.

### 5.7 ✅ Redirects válidos confirmados

- `.opencodex/chatJoe.md` → `chatJoe/README` ✅ (existe)
- `.opencodex/HOME.md` → `00-HOME` ✅ (existe)
- `.opencodex/_inbox/revisar/constitution-knowledge-os.md` → `rules/constitution-knowledge-os` ✅ (existe)

---

## 6. Recomendações para o PR 4 (arquivamento)

1. **Arquivar** `.opencodex/_inbox/antigos/` (5 com conteúdo + 2 vazios) com substitutos reais identificados — ✅ **concluído**: os 5 com conteúdo no PR 4 (2026-08-02); os **2 vazios** na Fase 5 (2026-08-03, sem substituto — sem conteúdo):
   - `state-project-state*.md` → substituto `PROJECT-SNAPSHOT.md`/`02-ESTADO-REAL-DO-PROJETO.md`
   - `brain-00-HOME.md`/`brain-README.md` → substituto `00-HOME.md`/`indice.md`
   - 2 vazios → sem substituto (vazios)
2. **Arquivar** `.opencodex/_inbox/revisar/constitution-knowledge-os.md` (stub) → substituto `rules/constitution-knowledge-os`.
3. **Revisar/decidir** o restante de `_inbox/revisar/` (8 docs) — especialmente a duplicidade `licoes-aprendidas` e o índice com links quebrados.
4. **Não arquivar** os 4 docs corrompidos (KNOWLEDGE-002) nem nenhum código/script/ferramenta.
5. **Nunca arquivar** `backend/`, `frontend/`, `scripts/`, `tools/`, `.github/`, `package.json` (regra da política).

---

## 7. Decisões pendentes (para o humano)

| # | Decisão | Bloqueia |
|---|---|---|
| 1 | Fechar ou reabrir o PR #68 (ADR-008) — ver §4.1 | Links ADR-008 quebrados |
| 2 | Fechar ou reabrir o PR #69 (CORE-BOOKING-001) — ver §4.2 | Merge futuro da Booking Capability |
| 3 | Prioridade da KNOWLEDGE-002 (re-encoding mojibake) | Matriz + FLUXOS + ATLAS + Diário legíveis |
| ~~4~~ | ~~Destino do `_inbox/revisar/` (8 docs) — arquivar vs manter~~ → **✅ RESOLVIDA em 2026-08-03** — constitution arquivado no PR 4; os 7 restantes arquivados com substituto + stubs (§5.5). | — |

---

## 8. Resumo de gates do PR 3

| Gate | Status |
|---|---|
| CI verde | ⏳ aguardando (PR ainda não aberto) |
| Sem conflito | ✅ (docs-only, sem tocar os mesmos arquivos de outros PRs abertos) |
| Nenhum código executável | ✅ (apenas 1 arquivo novo `.md` neste PR) |
| Somente documentação | ✅ |
| Nenhuma descoberta crítica que mude o plano | ✅ (achados são de documentação; nenhum bloqueia o merge deste PR) |

---

*Documento de classificação — PR 3 da Missão Autônoma com Gates. Nenhum documento foi deletado ou movido neste PR.*
