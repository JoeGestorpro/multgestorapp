# MultGestor

Plataforma **SaaS multi-tenant** com um **Core reutilizável** e módulos verticais por nicho de mercado. Nicho piloto em produção: **BarberGestor** (agenda, vendas, caixa, comissões, colaboradores, relatórios e agendamento online). Segundo nicho em scaffold: **ClimaGestor**.

## Stack

Express · PostgreSQL · Redis · React · Vite

Versões e dependências exatas em `backend/package.json` e `frontend/package.json`.

## Como executar

Pré-requisito: Node.js + cópia dos `.env.example`.

### Backend

```bash
cd backend
npm install
cp .env.example .env   # preencher com credenciais reais
npm run dev            # desenvolvimento (nodemon)
npm start              # produção
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # preencher com credenciais reais
npm run dev            # Vite dev server
npm run build          # build de produção
```

## Onde está cada parte

| Caminho | Conteúdo |
|---|---|
| `backend/` | API Express (rotas, middlewares, serviços, migrations, testes) |
| `frontend/` | SPA React + Vite |
| `docs/` | Documentação pública do projeto (arquitetura, deploy, runbooks) |
| `.opencodex/` | Knowledge OS — documentação operacional interna |

## Onde está a documentação

- **Estado atual do projeto:** [`CURRENT-STATE.md`](CURRENT-STATE.md)
- **Mapa da documentação pública:** [`docs/README.md`](docs/README.md)
- **Estado operacional detalhado (Knowledge OS):** [`.opencodex/projetos/multgestor/status-atual.md`](.opencodex/projetos/multgestor/status-atual.md)

## Como contribuir

Para humanos e agentes de IA, comece por:

1. [`README.md`](README.md) — este arquivo
2. [`AGENTS.md`](AGENTS.md) — regras fixas para agentes de IA (proteção de rotas, governança)
3. [`CURRENT-STATE.md`](CURRENT-STATE.md) — resumo operacional
4. [`docs/README.md`](docs/README.md) — mapa da documentação pública

O Knowledge OS (`.opencodex/`) tem entrada própria em [`.opencodex/00-HOME.md`](.opencodex/00-HOME.md).

### Pastas que NÃO pertencem ao runtime do produto

Estas pastas existem no repositório para ferramentas, automação e conhecimento — não fazem parte do runtime do produto e não devem ser tratadas como código de produção:

- `tools/` — ferramentas auxiliares
- `scripts/` — scripts de automação/operação
- `.agent/` — agentes e memória operacional
- `.opencode/` — automação / filas de tarefas
- `.opencodex/` — Knowledge OS (documentação operacional)
- `living-os/` — conhecimento vivo

## Licença

Ver licença e metadados em `backend/package.json` e `frontend/package.json`.
