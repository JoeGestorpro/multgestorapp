# Auditoria de Ferramentas — 2026-08-02 (PR 5)

> **Missão:** Autônoma com Gates · **PR:** 5 — Auditar ferramentas (sem remoção)
> **Data:** 2026-08-02 · **Base:** `origin/main` (`3ba44a2`)
> **Escopo:** `tools/`, `scripts/`, `.agent/`, `.opencode/`, `living-os/`, `ops/`
> **Regra:** **Nenhuma remoção** — apenas diagnóstico.

---

## 1. Resumo executivo

Foram inventariadas **6 áreas de ferramentaria**: 490 arquivos rastreados no git, distribuídos em:

| Área | Arquivos | Último commit | Veredito |
|---|---|---|---|
| `tools/joefelipe-agent/` | 136 | 2026-07-12 | **ATIVO / experimental** — projeto TS autocontido, não afeta backend/frontend |
| `scripts/` (1 arquivo) | 1 | 2026-07-04 | **ATIVO** — regenera Context Pack; sintaxe válida; alvo existe |
| `ops/backup/` (4 .ps1) | 4 | 2026-07-10 | **ATIVO** — automação de backup validada em prod (PR #22) |
| `living-os/ai/` (6 docs) | 6 | 2026-07-12 | **REFERENCE** — documentação operacional do agente |
| `.opencode/` (40 arquivos) | 40 | 2026-07-20 | **MISTO** — `command/` + `rules/` ativos; `plans/` histórico |
| `.agent/` (303 arquivos) | 303 | 2026-06-25 | **LEGADO / REFERENCE** — kit Antigravity, não referenciado por runtime |

**Nenhuma remoção recomendada neste PR.** Nenhuma descoberta crítica de segurança (apenas placeholders de API key, não secrets reais).

---

## 2. Método

- Inventário top-level + subpastas via `git ls-files` (arquivos **rastreados**, não byte-a-byte).
- Contagem por tipo de arquivo (`ts`, `py`, `md`, `json`, etc.).
- Histórico git por área (`git log origin/main -- <dir>`).
- Verificação de referências cruzadas (CI, `.github/`, `CLAUDE.md`, `AGENTS.md`, `README.md`, planos históricos).
- `node --check` em scripts JS/TS p/ validar sintaxe.
- Escaneamento de placeholders de secrets (não secrets reais).

---

## 3. Inventário por área

### 3.1 `tools/` — 136 arquivos rastreados (1 subpasta)

**`tools/joefelipe-agent/`** (136 rastreados; 128 `src/*.ts` + `runtime/` (2) + raiz 6):

```
tools/joefelipe-agent/
├── src/                 (128 .ts)  — agente CLI (dev, status, morning, close, mission, plan, llm)
├── runtime/             (2)  — .gitignore + .gitkeep (vazio por design)
├── .env.example         — template de env (higiene OK)
├── .gitignore
├── README.md
├── package-lock.json
├── package.json         — private; tsx/tsc; sem dependências runtime além de dev
└── tsconfig.json
```

- **6 commits**, último `c7708d6` (2026-07-12, "test(agent): cobertura dedicada do Prompt Generator V4").
- **Node modules NÃO presentes** no checkout (e `node_modules/` no `.gitignore` raiz). O número "757" citado em planos antigos incluía `node_modules/` não-rastreado.
- **Dependências:** nenhuma externa a runtime (só `@types/node`, `tsx`, `typescript` em devDependencies).

### 3.2 `scripts/` — 1 arquivo

- **`generate-context-pack.js`** (7,8 KB) — regenera os metadados mecânicos do Context Pack (`.opencodex/handoff/context-pack/PACK-0X.md`) + detecção de deriva.
- **1 commit**, `77a4cba` (2026-07-04).
- `node --check` → **sintaxe válida**. Alvo `.opencodex/handoff/context-pack/` (6 PACK-*) **existe**.
- Não referenciado por CI/.github; executado manualmente.

### 3.3 `ops/backup/` — 4 arquivos (.ps1)

| Arquivo | Linhas | Função |
|---|---|---|
| `register-tasks.ps1` | 59 | Registra tarefas agendadas |
| `run-backup.ps1` | 200 | Executa backup local + valida |
| `test-guard2-sid.ps1` | 135 | Testa guarda SID |
| `upload-external.ps1` | 139 | Upload para Backblaze B2 |

- **1 commit**, `94aa679` (2026-07-10, "feat(ops): backup-restore-check + Backblaze B2 upload + daily scheduler").
- **Não referenciado em `.github/`** (executado por scheduler do Windows, não por CI).
- Per memória do projeto: automação de backup **validada em prod** (PR #22 merged, 2026-06-30); dump via conexão direta (não pooler).

### 3.4 `living-os/ai/` — 6 documentos

`joefelipe-agent-execution-core.md`, `joefelipe-llm-core.md`, `joefelipe-mission-builder.md`, `joefelipe-prompt-generator.md`, `prd-joefelipe-v0.1.md`, `roadmap-joefelipe-agent.md`.

- **5 commits**, último `b858bf3` (2026-07-12, "docs(governance): preservar documentação operacional do agente").
- Documentação de conceito/planejamento do agente — **REFERENCE**, sem código.

### 3.5 `.opencode/` — 40 arquivos

| Subpasta | Arquivos | Papel | Status |
|---|---|---|---|
| `command/` | 4 | Comandos slash do executor OpenCode (`/next-task`, `/complete-task`, `/audit-task`, `/abacatepay`) | **ATIVO** (governança) |
| `rules/` | 1 | `auto-queue-runner.md` — regra do executor | **ATIVO** (governança) |
| `plans/` | 35 | Planos históricos (GATE-*, separação-14-commits, auditoria-*) | **REFERENCE** (histórico) |

- **6 commits**, último `ba55065` (2026-07-20).
- `command/next-task.md` + `rules/auto-queue-runner.md` formam o protocolo do executor OpenCode (PREFLIGHT obrigatório, staging seletivo, hard stops) — **referenciados pela memória operacional**.

### 3.6 `.agent/` — 303 arquivos rastreados

| Subpasta | Arquivos | Conteúdo |
|---|---|---|
| `skills/` | 136 (120 .md + 16 .py, 40 dirs) | Skills do kit Antigravity |
| `marketing/` | 54 | Conteúdo de marketing (ads, branding) |
| `agents/` | 25 | Agentes especialistas (.md) |
| `workflows/` | 17 | Workflows (.md) |
| `memory/` | 16 | Memória operacional (features, decisions, implementation-log) |
| `context/` | 12 | Regras de contexto (backend, frontend, database, deployment) |
| `system/` | 4 | Sistema (ai-audit, feature-state-engine, etc.) |
| `scripts/` | 4 (.py) | auto_preview, checklist, session_manager, verify_all |
| `.shared/` | ~30 | Dados CSV do kit ui-ux-pro-max |
| `Joe-orchestrators/` | 2 | Orquestradores |
| `rules/` | 1 | Regras |
| raiz | 3 | `ARCHITECTURE.md`, `INDEX.md`, `mcp_config.json` |

- **7 commits**, último `75b57bc` (2026-06-25).
- `.gitignore` já cobre: `.agent/runtime/`, `.agent/skills/create-capability/`, `create-vertical/`, `event-driven-patterns/`, `multi-tenant-patterns/`, `skills-upload-ready/`.
- `ARCHITECTURE.md` descreve "Antigravity Kit + Agentes e Skills específicos da plataforma" (25 agentes, 41 skills, 15 workflows).
- `mcp_config.json` contém **placeholders** `YOUR_API_KEY` e `${STITCH_API_KEY}` — não são secrets reais, mas merecem nota.

---

## 4. Avaliação por item (usado? legado? experimental? remover? depende?)

| Item | Usado? | Legado? | Experimental? | Pode remover? | Depende de outro sistema? |
|---|---|---|---|---|---|
| `tools/joefelipe-agent/` | Sim (uso manual/dev) | Não | Sim | **Não** (projeto em evolução, 6 commits, testes) | Não afeta backend/frontend; autocontido |
| `scripts/generate-context-pack.js` | Sim (regenera pack) | Não | Não | Não (target PACK-* existe) | `.opencodex/handoff/context-pack/` |
| `ops/backup/*.ps1` | Sim (scheduler prod) | Não | Não | **Não** (validado em prod) | Backblaze B2, conexão direta Postgres |
| `living-os/ai/` | Como referência | Não | Sim | Não (documentação) | — |
| `.opencode/command/` + `rules/` | Sim (executor OpenCode) | Não | Não | Não (governança ativa) | `.opencodex/queue/`, `.opencodex/templates/` |
| `.opencode/plans/` (35) | Como histórico | Sim | — | Não (preservar histórico) | — |
| `.agent/` (303) | Não (kit externo Antigravity) | Sim | Sim | **Não neste PR** (candidato a reavaliar; ver §6) | Ambiente externo Antigravity (não o runtime) |

---

## 5. Achados

### 5.1 🟡 `.agent/` — kit externo (Antigravity/Gemini), não usado pelo runtime

303 arquivos descrevem um kit de agente (Antigravity) que **não é executado pelo backend/frontend** e **não é referenciado por CI**. A última alteração é de 2026-06-25. O conteúdo é majoritariamente `.md` (configuração/prompts) + 4 scripts `.py` + dados CSV de marketing. É o maior bloco de ferramentaria do repo e o menos conectado ao produto.

### 5.2 🟡 `.agent/mcp_config.json` — placeholders de API key

`"YOUR_API_KEY"` (context7) e `${STITCH_API_KEY}` são **placeholders**, não secrets reais. Verificado: nenhum valor real vazado. Nota: o arquivo comenta "setup mcp server in ~/.gemini\antigravity\mcp_config.json" — é um template para ambiente externo.

### 5.3 🟢 `tools/joefelipe-agent` — higiene correta

`.env.example` presente, `node_modules/` ignorado, sem secrets rastreados, `package-lock.json` presente. Projeto autocontido que não toca o produto.

### 5.4 🟢 Correção de contagem

Planos antigos citam "757 arquivos em `tools/`" — **incorreto** para o que está rastreado: são **136**. O número maior incluía `node_modules/` não-rastreado. `tools/e2e/` **não existe em `main`** (é local, não commitado — conforme esperado).

### 5.5 🟢 Nenhum secret/credencial real

Escaneado `mcp_config.json`, `.env.example` e scripts: apenas placeholders. Nenhum secret real rastreado.

---

## 6. Recomendações (sem remoção neste PR)

1. **Manter** `tools/joefelipe-agent/`, `scripts/`, `ops/backup/`, `living-os/` — ativos, autocontidos, validados.
2. **Manter** `.opencode/command/` + `rules/` — governança ativa do executor.
3. **Reavaliar `.agent/` em decisão humana** (fora deste PR):
   - Opção A: manter como documentação de referência do kit Antigravity (zero esforço).
   - Opção B: mover para repositório separado / wiki, liberando ~300 arquivos do repo principal.
   - **Não remover sem essa decisão** — não há substituto identificado (regra do PR 4).
   - ✅ **Resolvido em 2026-08-03:** decisão tomada via **ADR-010** (`mapas/decisions/ADR-010-agent-externo.md`) — **Opção A, MANTER** como referência documental, nenhuma remoção. Ver [[../../projetos/multgestor/mapas/decisions/ADR-010-agent-externo]].
4. **Limpar** o placeholder `YOUR_API_KEY` em `.agent/mcp_config.json` (trocar por instrução clara de setup) — pode ser feito em PR futuro, é docs/config.
5. **Registrar** a correção de contagem (757 → 136) para não re-propagar erro em planos futuros.

---

## 7. Resumo de gates do PR 5

| Gate | Status |
|---|---|
| CI verde | ⏳ (verificar no merge) |
| Nenhum conflito | ⏳ (base limpa em `3ba44a2`) |
| Nenhuma alteração em código executável | ✅ (apenas 1 doc `.md` novo) |
| Somente documentação | ✅ |
| Nenhuma descoberta crítica | ✅ (nenhum secret, nenhum runtime quebrado; achados 🟡 são decisões, não quebras) |

---

*Documento de auditoria — PR 5, Missão Autônoma com Gates. Nenhuma remoção executada.*
