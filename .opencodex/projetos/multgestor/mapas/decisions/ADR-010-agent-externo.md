---
tipo: decisao
area: infra
status: aprovado
progresso: 100
criticidade: baixa
bloqueia_producao: false
bloqueia_venda: false
ultima_revisao: 2026-08-03
---

# ADR-010 — `.agent/` é ferramenta externa; decisão de mantê-lo como referência

> **Status:** ✅ **APROVADA** — registra a decisão sobre o destino do `.agent/` (303 arquivos), abrindo a pendência humana #4 da [[../../../../auditorias/multgestor/2026-08-consolidacao-documental]].
> **Supera:** não. Complementa a auditoria [[../../../../auditorias/multgestor/2026-08-02-auditoria-ferramentas]] §5.1/§6.3.
> **Decisão:** **Opção A — manter** como documentação de referência do kit Antigravity. **Nenhuma remoção.**

## Por que este documento existe

A auditoria de ferramentas (PR #5) classificou o `.agent/` como **LEGADO / REFERENCE** — kit de agente **Antigravity** que não é executado pelo backend/frontend e não é referenciado por CI. Com 303 arquivos rastreados e última alteração em 2026-06-25, é o maior bloco de ferramentaria do repo e o menos conectado ao produto. A auditoria deixou **duas opções** para decisão humana:

| Opção | Ação | Custo |
|---|---|---|
| **A — Manter (decisão)** | Manter como documentação de referência do kit Antigravity | Zero |
| B — Mover | Mover para repositório separado / wiki, liberando ~300 arquivos do repo principal | Esforço de extração + risco de perda de contexto |

A regra da própria auditoria (PR 4): **não remover sem substituto identificado**. Nenhum substituto foi identificado.

## Contexto

O `.agent/` contém um kit completo de agente para ambiente externo (Antigravity/Gemini): `skills/` (136), `marketing/` (54), `agents/` (25), `workflows/` (17), `memory/` (16), `scripts/`, `rules/`, `system/`, `context/`, `Joe-orchestrators/` e raiz (`ARCHITECTURE.md`, `INDEX.md`, `mcp_config.json`). Seu `mcp_config.json` usa **placeholders** `YOUR_API_KEY` e `${STITCH_API_KEY}` — **não são secrets reais** (nenhum valor vazado), mas merecem instrução de setup (tratado na Fase 5 da consolidação).

Não é referenciado por nenhum workflow de CI nem importado pelo runtime do MultGestor. O runtime e a governança do projeto usam `.opencode/` e `.opencodex/` (namespaces canônicos), não `.agent/`.

## Problema

O `.agent/` ocupa espaço no repo principal sem estar conectado ao produto, o que cria ruído para quem navega o repositório e risco de confusão entre `.agent/` (externo) e `.opencodex/` (canônico do projeto).

## Alternativas avaliadas

| Critério | A — Manter (referência) | B — Mover (repo separado) |
|---|---|---|
| Esforço | Zero | Extração + revisão de ~300 arquivos |
| Risco de perda de contexto | Nenhum | Alto (links/wikilinks, histórico, contexto do kit) |
| Ruído no repo principal | Permanece | Remove |
| Conectividade com o produto | Não afeta | Não afeta |
| Bloqueio de produção/venda | Nenhum | Nenhum |

## Decisão

**Opção A — MANTER o `.agent/` como documentação de referência do kit Antigravity.**

- **Nenhuma remoção** de arquivos do `.agent/`.
- **Nenhuma alteração** de código executável, CI, runtime ou configuração de produto.
- O `.agent/` permanece **classificado como FERRAMENTA EXTERNA** — referência documental, não parte operacional do MultGestor.

## Consequências

**Positivas:**
- Preserva o contexto completo do kit Antigravity sem esforço e sem risco de perda.
- Nenhuma mudança no runtime, CI ou no produto — decisão reversível a qualquer momento.

**Negativas:**
- O ruído de ~300 arquivos no repo principal permanece.
- Risco residual de confusão entre `.agent/` (externo) e `.opencodex/` (canônico) — mitigado pela presente classificação explícita e pelos comentários no `mcp_config.json`.

## Reavaliação

Reavaliar esta decisão se (a) o kit Antigravity for descontinuado, (b) o repo principal crescer a ponto de o ruído superar o valor de referência, ou (c) um substituto interno para o kit for identificado. A extração para repo separado continua disponível como opção futura.

## Referências

- Auditoria: [[../../../../auditorias/multgestor/2026-08-02-auditoria-ferramentas]] §5.1, §6.3
- Consolidação (pendência #4): [[../../../../auditorias/multgestor/2026-08-consolidacao-documental]]
- Limpeza do placeholder `YOUR_API_KEY`: Fase 5 da consolidação documental
