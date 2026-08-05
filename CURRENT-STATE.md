# CURRENT-STATE — Estado atual do MultGestor

> **Este documento é um índice operacional. Ele não substitui a documentação detalhada. Em caso de conflito, prevalecem as fontes referenciadas abaixo.**
>
> O commit utilizado para gerar este estado é informado na revisão correspondente.

## O que é

SaaS multi-tenant com Core reutilizável + módulos verticais por nicho. Nicho piloto em produção: **BarberGestor**. Segundo nicho em scaffold: **ClimaGestor**.

## Estado das áreas

| Área | Situação |
|---|---|
| Backend | Modular (rotas, middlewares, serviços); outbox/eventos; rate limiting; billing pluggável; proteção de rotas R-003 ativa |
| Frontend | SPA React; frontend de cliente (agendamento) e painel do barbeiro |
| CI | GitHub Actions — unit + integração (Postgres efêmero) + lint |
| Deploy | Render (back) + Vercel (front), gated por CI |
| Migrations | Automáticas, bloqueantes, estritas, idempotentes (aplicadas pelo backend no boot) |
| Banco / Multi-tenant | RLS runtime ativo; rotas públicas de booking com contexto de tenant |

## Riscos conhecidos

Riscos temporários (ex.: integração externa pendente, credenciais, estado de produção) são mantidos nas fontes canônicas, que são atualizadas com mais frequência:

- [`.opencodex/projetos/multgestor/status-atual.md`](.opencodex/projetos/multgestor/status-atual.md)
- [`.opencodex/00-HOME.md`](.opencodex/00-HOME.md)

Este índice não duplica esses riscos para evitar desatualização.

## Hierarquia de fontes

```
CURRENT-STATE.md
├── resumo operacional de entrada
├── .opencodex/PROJECT-SNAPSHOT.md                   (snapshot de uma página — prioridade)
├── .opencodex/02-ESTADO-REAL-DO-PROJETO.md          (estado real detalhado e evidenciado)
├── .opencodex/projetos/multgestor/status-atual.md   (estado operacional detalhado da máquina)
└── .opencodex/00-HOME.md                            (entrada do Knowledge OS)
```

> **KNOWLEDGE-001 — resolvido (2026-08-02).** Os documentos `PROJECT-SNAPSHOT.md` e `02-ESTADO-REAL-DO-PROJETO.md` foram consolidados em `main` via PR #74 (merge `f6056f2`) e passam a ter prioridade nesta hierarquia. A auditoria completa da consolidação: [`.opencodex/auditorias/multgestor/2026-07-23-knowledge-001-consolidacao.md`](.opencodex/auditorias/multgestor/2026-07-23-knowledge-001-consolidacao.md).

## Regra de divergência entre fontes

Se as fontes referenciadas acima discordarem entre si, a divergência deve ser **registrada explicitamente** (não resolvida silenciosamente). O critério de resolução é a hierarquia de autoridade definida em [`AGENTS.md`](AGENTS.md).

## Documentação relacionada

- [`README.md`](README.md) — porta de entrada humana
- [`AGENTS.md`](AGENTS.md) — regras fixas para agentes de IA
- [`docs/README.md`](docs/README.md) — mapa da documentação pública

## Fluxo de missão (padrão)

- [`.opencodex/workflow.md`](.opencodex/workflow.md) — ciclo de vida da missão + 6 etapas (Preparar → Diagnosticar → Implementar → Validar → Registrar → Entregar).
- [`.opencodex/rules/regras-permanentes.md`](.opencodex/rules/regras-permanentes.md) — documento único de regras permanentes (produção, `.env`, deploy, testes, multi-tenant).
- [`.opencodex/chatJoe/missoes/modelo.md`](.opencodex/chatJoe/missoes/modelo.md) — template único enxuto de missão (`01-Objetivo … 06-Resultado`).
