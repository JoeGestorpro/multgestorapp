# Documentação — MultGestor

> `docs/` é a **documentação pública do projeto** (arquitetura, deploy, runbooks, decisões). `.opencodex/` é a **documentação operacional do Knowledge OS** (estado, regras, wikilinks). Os dois possuem propósitos diferentes — não mover conteúdo de um para o outro sem justificativa.

## Índice por categoria

| Categoria | Documento principal |
|---|---|
| **Arquitetura** | [`architecture-decisions.md`](architecture-decisions.md) (ADR — OFICIAL · VINCULANTE) · [`PLATFORM_ARCHITECTURE.md`](PLATFORM_ARCHITECTURE.md) · [`core/runtime-map.md`](core/runtime-map.md) |
| **Deploy** | [`DEPLOY_CHECKLIST.md`](DEPLOY_CHECKLIST.md) |
| **CI/CD** | [`CI_CD.md`](CI_CD.md) |
| **Segurança** | [`SECURITY-TENANT-ISOLATION.md`](SECURITY-TENANT-ISOLATION.md) |
| **Frontend** | [`frontend/`](frontend/) (design system, design tokens, catálogo de componentes) |
| **Runbooks** | [`runbooks/`](runbooks/) (release safety gate, fase de estabilização, backup/restore, billing, integrações) |

Demais documentos existentes em `docs/` (eventos de domínio, arquitetura de eventos, governança MCP, core history, lições aprendidas, mapa de capacidades, relatórios de auditoria) pertencem à categoria temática correspondente acima — consulte o arquivo direto pelo nome se souber o que procura.

## Estado do projeto (Knowledge OS)

Documentos canônicos de estado, consolidados na KNOWLEDGE-001 (PR #74):

| Documento | Conteúdo |
|---|---|
| [`.opencodex/PROJECT-SNAPSHOT.md`](../.opencodex/PROJECT-SNAPSHOT.md) | Snapshot de uma página — o primeiro doc que IA/humano lê ao entrar |
| [`.opencodex/02-ESTADO-REAL-DO-PROJETO.md`](../.opencodex/02-ESTADO-REAL-DO-PROJETO.md) | Estado real detalhado e evidenciado (v23) |
| [`.opencodex/projetos/multgestor/arquitetura-canonica/`](../.opencodex/projetos/multgestor/arquitetura-canonica/) | Arquitetura canônica do Core (11 docs) |
| [`.opencodex/projetos/multgestor/status-atual.md`](../.opencodex/projetos/multgestor/status-atual.md) | Estado operacional detalhado da máquina |

## Autoridade

- `docs/` descreve **implementação e operação** do produto.
- A autoridade do **Knowledge OS** está em `.opencodex/rules/` e na constituição correspondente (ver hierarquia de autoridade em [`../AGENTS.md`](../AGENTS.md)).
- A constituição do **produto** está em [`.opencodex/projetos/multgestor/constituicao.md`](../.opencodex/projetos/multgestor/constituicao.md).

## Arquivamento

Documentos que perderam o status ativo seguem para [`archive/`](archive/), conforme a [política de arquivamento](archive/README.md).
