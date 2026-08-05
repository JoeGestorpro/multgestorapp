# AGENTS.md — Instruções fixas para agentes de IA (MultGestor)

> Para qualquer agente de IA que trabalhe neste repositório (Claude Code e outros). Regras vinculantes. Ver também `CLAUDE.md`.

## 🔁 Fluxo de missão padrão (OBRIGATÓRIO)

Toda missão segue **6 etapas**: **Preparar → Diagnosticar → Implementar → Validar → Registrar → Entregar**.

- Fluxo completo e ciclo de vida: [`.opencodex/workflow.md`](.opencodex/workflow.md).
- Regras permanentes (produção, `.env`, deploy, `--forceExit`, stage seletivo, etc.): [`.opencodex/rules/regras-permanentes.md`](.opencodex/rules/regras-permanentes.md) — **não repetir** em cada missão.
- Toda missão usa o **template enxuto** [`chatJoe/missoes/modelo.md`](.opencodex/chatJoe/missoes/modelo.md) (seções `01-Objetivo … 06-Resultado`).

## 🛡️ Proteção de rotas e controle de abuso (OBRIGATÓRIO)

Ao criar/alterar qualquer rota ou funcionalidade exposta, responder e tratar **antes** de dar como pronto:

1. Pode gerar abuso?
2. Gera custo?
3. Precisa de rate limit?
4. Precisa de limite por tenant ou usuário?

Sem responder as 4 e sem aplicar a proteção correspondente (ou justificar a isenção por escrito), a rota **não está pronta**. Regra canônica: `.opencodex/rules/route-protection-abuse-control.md`. Backbone técnico: missão **R-003**.

## Governança

- Autoridade vinculante (hierarquia, do maior para o menor poder de resolução de conflito):
  1. **Código executável, migrations e configurações de CI/deploy**
  2. **Constituição do Produto** → `.opencodex/projetos/multgestor/constituicao.md`
  3. **Constituição do Knowledge OS** → `.opencodex/rules/constitution-knowledge-os.md`
  4. **Regras operacionais** → `.opencodex/rules/`
  5. **`AGENTS.md`** (este arquivo)
  6. **`CURRENT-STATE.md`** (índice)
  7. **`README.md`**
- Sem push/merge/deploy/migration/cleanup sem autorização humana. Stage seletivo (sem `git add -A`). Ambiente **Windows + PowerShell**.

## Ordem de leitura (obrigatória)

Para qualquer agente de IA ou humano entrando no repositório:

```
README.md → AGENTS.md → CURRENT-STATE.md → PROJECT-SNAPSHOT.md → 02-ESTADO-REAL-DO-PROJETO.md → status-atual.md → docs/README.md
```

- [`README.md`](README.md) — porta de entrada humana (o que é, como executar, onde está cada parte).
- `AGENTS.md` (este arquivo) — regras fixas e esta ordem de leitura.
- [`CURRENT-STATE.md`](CURRENT-STATE.md) — resumo operacional e índice de fontes.
- [`.opencodex/PROJECT-SNAPSHOT.md`](.opencodex/PROJECT-SNAPSHOT.md) — snapshot de uma página do estado real (consolidação KNOWLEDGE-001).
- [`.opencodex/02-ESTADO-REAL-DO-PROJETO.md`](.opencodex/02-ESTADO-REAL-DO-PROJETO.md) — estado real detalhado e evidenciado (consolidação KNOWLEDGE-001).
- [`.opencodex/projetos/multgestor/status-atual.md`](.opencodex/projetos/multgestor/status-atual.md) — estado operacional detalhado do Knowledge OS.
- [`docs/README.md`](docs/README.md) — mapa da documentação pública.

## Classificação das pastas

| Categoria | Pastas |
|---|---|
| **Produto (runtime)** | `backend/`, `frontend/` |
| **Ferramentas / automação** | `tools/`, `scripts/`, `ops/` |
| **Knowledge OS (documentação operacional)** | `.opencodex/`, `.opencode/`, `.agent/`, `living-os/` |

Pastas de Knowledge OS e ferramentas **não** fazem parte do runtime do produto — não tratá-las como código de produção.

## Hierarquia documental

```
CURRENT-STATE.md
├── resumo operacional de entrada
├── .opencodex/PROJECT-SNAPSHOT.md                   (snapshot de uma página — prioridade)
├── .opencodex/02-ESTADO-REAL-DO-PROJETO.md          (estado real detalhado e evidenciado)
├── .opencodex/projetos/multgestor/status-atual.md   (estado operacional detalhado)
└── .opencodex/00-HOME.md                            (entrada do Knowledge OS)
```

**Regra de divergência:** se duas fontes discordarem, registrar a divergência explicitamente — nunca escolher silenciosamente. O critério de resolução é a hierarquia de autoridade da seção Governança.

## Comandos seguros e restrições de movimentação/limpeza

- **Nunca** usar `git clean`, `git reset --hard`, `git stash`, `git add -A`/`git add .`.
- **Nunca** trocar de branch automaticamente ou sem autorização.
- Stage **seletivo**, arquivo por arquivo.
- **Nunca** mover, arquivar ou apagar arquivos existentes sem missão explícita para isso. Arquivamento segue a [política em `docs/archive/`](docs/archive/README.md) e nunca envolve código/scripts.
- Ambiente: **Windows + PowerShell**.

## Relação com CURRENT-STATE.md

`CURRENT-STATE.md` é um **índice operacional**, não uma fonte de verdade concorrente. Ele aponta para as fontes canônicas; em conflito, prevalecem as fontes referenciadas na hierarquia da seção Governança.
