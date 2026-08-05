# CLAUDE.md — Instruções fixas para o Claude Code (MultGestor)

> Carregado automaticamente em toda sessão. Regras vinculantes; em conflito, prevalece a hierarquia de autoridade abaixo. Regras gerais para agentes de IA: [`AGENTS.md`](AGENTS.md).

## 🔁 Fluxo de missão padrão (OBRIGATÓRIO)

Toda missão segue 6 etapas: **Preparar → Diagnosticar → Implementar → Validar → Registrar → Entregar**. Fluxo e ciclo de vida: `.opencodex/workflow.md`. Regras permanentes (não tocar produção, não alterar `.env`, não deploy, não `--forceExit`, stage seletivo): `.opencodex/rules/regras-permanentes.md` — não repetir em cada missão. Toda missão usa o template enxuto `.opencodex/chatJoe/missoes/modelo.md`.

## 🛡️ Proteção de rotas e controle de abuso (OBRIGATÓRIO)

Ao **criar ou alterar qualquer rota/endpoint exposto**, antes de dar como pronto você DEVE responder e tratar:

1. **Pode gerar abuso?**
2. **Gera custo?** (banco/compute/egress ou integração paga: e-mail, WhatsApp, IA, storage)
3. **Precisa de rate limit?**
4. **Precisa de limite por tenant ou usuário?**

- Rota exposta sem responder as 4 perguntas e sem aplicar a proteção correspondente (ou justificar a isenção por escrito) **não está pronta**.
- Use `createRateLimit` (`backend/src/middlewares/rate-limit.middleware.js`). Rotas públicas que escrevem (ex.: `POST /public/:slug/appointments`) são sempre candidatas a rate limit + limite por tenant.
- Regra canônica completa: `.opencodex/rules/route-protection-abuse-control.md`. Backbone técnico: missão **R-003**.

## Governança (resumo)

- Autoridade vinculante (hierarquia, do maior para o menor poder de resolução de conflito):
  1. **Código executável, migrations e configurações de CI/deploy**
  2. **Constituição do Produto** → `.opencodex/projetos/multgestor/constituicao.md`
  3. **Constituição do Knowledge OS** → `.opencodex/rules/constitution-knowledge-os.md`
  4. **Regras operacionais** → `.opencodex/rules/`
  5. **`AGENTS.md`** (regras gerais para agentes de IA)
  6. **`CURRENT-STATE.md`** (índice)
  7. **`README.md`**
- Sem push/merge/deploy/migration sem autorização humana explícita. Stage seletivo (sem `git add -A`). Nunca `git clean`/`git stash`/troca de branch automática.
- Ambiente: **Windows + PowerShell**.
