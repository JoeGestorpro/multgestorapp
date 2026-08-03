# Diário do Projeto

> Responde: **"O que aconteceu?"**
> Registro cronológico de eventos reais — o que foi feito, quando, e por quem
> (humano ou IA). Não é o lugar para "por que decidimos" (isso são as
> [[decisoes/visao-geral|Decisões]]) nem para "como funciona" (isso é a
> [[Base de Conhecimento]]).

## Template de entrada

```markdown
## AAAA-MM-DD

**Resumo:** uma frase sobre o dia.

**O que foi feito:**
- Item 1
- Item 2

**Decisões tomadas:** (link para `decisoes/` se virou ADR formal)

**Pendências para o próximo dia:**
- Item 1
```

---

## 2026-07-07

**Resumo:** Fase 10/11 do JoeFelipe Agent implementadas e testadas; `.opencodex/brain/` reorganizado por projetos/áreas; camada de navegação MOC e governança documental estabelecidas.

**O que foi feito:**
- Fase 10 (LLM Cost Safety): `BudgetProvider`, `RateLimitProvider`, `CircuitBreakerProvider` envelopando o `LlmEngine`; custo real parseado da API; evento `llm:cost` persistido; card "LLM Cost" no painel.
- Fase 11-B.1 (E2E Foundation): endpoint `/api/llm/test` sem side effects; parser resiliente em `LLMPlanningStrategy`; suíte `e2e.test.ts` com provider simulado.
- Reorganização do `.opencodex/brain/` (monolítico) em `projetos/`, `areas/`, `auditorias/`, `decisoes/`, `prompts/`, `_inbox/` — 324 arquivos movidos via `git mv`, 127 wikilinks corrigidos.
- Camada MOC: `00-HOME.md` reformulado, `BarberGestor - HOME.md`, `MultCriativos - HOME.md`, 6 índices de área técnica.
- Governança documental: [[Governanca-Documental]] com 8 documentos canônicos, [[Base de Conhecimento]] consolidada, [[Segundo Cérebro]] indexado, este diário criado.

**Decisões tomadas:**
- `knowledge-os.md` marcado como legado — conhecimento técnico permanente migrado para [[Base de Conhecimento]].
- Mapa de correspondência entre pergunta canônica e arquivo real documentado em [[Governanca-Documental]] (inclui a resolução da ambiguidade "Índice Geral" vs "Mapa do Projeto").

**Pendências para o próximo dia:**
- Os 6 arquivos-raiz protegidos (`ATLAS.md`, `CONVENCOES.md`, `FLUXOS.md`, `GLOSSARIO.md`, `HOME.md`, `MAPA-DAS-PASTAS.md`) ainda referenciam o antigo `brain/` e têm links quebrados — precisam de revisão manual humana (não podem ser editados por missão automatizada, por regra).
- `_inbox/revisar/` e `_inbox/antigos/` ainda têm itens pendentes de classificação final.

---

## 2026-07-15

**Resumo:** Limpeza completa de PRs obsoletos, auditoria da feature AI, auditoria completa do sistema (CHECKLIST_AUDITORIA_GERAL), e atualização do vault de conhecimento.

**O que foi feito:**
- **PR #4** (Frontend Foundation): Fechado como obsoleto, branch deletada
- **PR #5** (Supabase Skills): Fechado como obsoleto (diretório .agents/skills/ não existe; repo usa .agent/skills/, 67 commits atrás de main). 40 skills abandonadas.
- **PR #14** → **PR #24** (Backup): Recuperado, merge realizado (94aa679), CI ✅, migrations ✅, Render ✅, Vercel ✅. PR #14 fechado, branch antiga deletada.
- **Feature AI (IA Operacional)**: Auditoria completa — 18 arquivos, ~1500 linhas, 22 testes unitários, 7 topology guards. Migração 031 criada (idempotente, não aplicada ao Supabase). **Veredito: segura, pronta para staging.**
- **Auditoria de qualidade de código**: Coverage 61.9% geral; CC média 11.2; 4 CVEs altos (multer, nodemailer, ws, form-data) corrigíveis via 
pm audit fix.
- **Auditoria completa do sistema (CHECKLIST_AUDITORIA_GERAL)**: 6 blocos verificados. Veredito: **Aprovado com ressalvas**. 2 P0 (segredos de produção em disco; controlador eq.companyId indefinido). 5 P1. 12 P2.
- main sincronizado com origin/main (inclui merge PR #24)
- Vault de conhecimento atualizado (este diário, fila de missões, ADRs, relatório de auditoria)

**Decisões tomadas:**
- ADR-10: Skills Supabase rejeitadas — .agents/skills/ não existe no repo; .agent/skills/ já é o padrão
- Feature AI pronta para staging (decisão de deploy aguarda humano)
- 
pm audit fix disponível mas precisa de autorização

**Pendências para o próximo dia:**
- Decidir branch de staging para feature AI
- Autorizar 
pm audit fix para corrigir 4 CVEs altos
- Commit da reorganização .opencodex/ (341 arquivos sujos)
- Executar planos de atualização dos vaults (Obsidian + .opencodex/)
