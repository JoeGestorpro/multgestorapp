# D-018 — Fluxo Operacional Padrão de Missões + Regras Permanentes Centralizadas

> **Status:** DECIDIDO
> **Data:** 2026-08-04
> **Responsável:** JoeFelipe (decisão) · Claude Code (execução)
> **Relacionamentos:** [[decisions/README]] · [[../rules/regras-permanentes]] · [[../workflow]] · [[../chatJoe/missoes/modelo]]

---

## Problema

Planos longos misturavam implementação, testes, documentação e PR num único documento. As regras permanentes (não tocar produção, não alterar `.env`, não deploy, não `--forceExit`, stage seletivo, etc.) estavam **repetidas em 30+ documentos**, gerando drift e impossibilitando manutenção consistente. Cada missão reescrevia o mesmo contexto.

## Contexto

- O plano técnico da frente em andamento foi aprovado, mas o usuário decidiu mudar **a forma de execução** de todas as missões do MultGestor.
- Objetivo central: **não depender do Claude** — qualquer IA (ChatGPT, Gemini, Codex, Cursor, OpenCode) deve entender o projeto e atualizar missões em poucos minutos, da mesma forma.
- O executor OpenCode (`.opencodex/queue/`, preflight, `/next-task`) fica **intacto por compatibilidade**; o novo padrão é documental e orienta o fluxo de trabalho diário.
- Mapeamento realizado em 2026-08-04: regras permanentes espalhadas por AGENTS/CLAUDE, constituição, `.opencodex/rules/`, queue, runbooks, `.agent/` etc.

## Alternativas

### Alternativa A — Só padronizar documentos, deixar executor intacto
Descrição: criar as 2 regras canônicas + template enxuto; não tocar a maquinaria OpenCode.
Prós: baixo risco, migra o fluxo sem quebrar compatibilidade.
Contras: a fila/executor legado segue existindo (pode confundir).

### Alternativa B — Padrão + reescrever executor OpenCode
Descrição: além do documental, reescrever cards da fila, preflight e `/next-task`.
Prós: consistência total.
Contras: mexe em automação que hoje não é o centro do fluxo; risco de quebrar o executor.

### Alternativa C — Manter como está
Prós: zero esforço.
Contras: mantém o drift de regras repetidas e os planos longos.

## Decisão

**Alternativa A**, com agnosticismo de ferramenta como princípio vinculante:
- Criar `.opencodex/workflow.md` (uma página — ciclo de vida da missão + 6 etapas).
- Criar `.opencodex/rules/regras-permanentes.md` (documento único de regras permanentes).
- Reescrever `.opencodex/chatJoe/missoes/modelo.md` como **fonte única** enxuta (seções `01-Objetivo … 06-Resultado`); templates específicos herdam o base (banner de 1 linha).
- Estados padronizados: `PENDENTE | EM_EXECUCAO | AGUARDANDO_VALIDACAO | BLOQUEADA | CONCLUIDA`.
- IDs de missão sequenciais `MISSAO-XXX`, independentes do nome.
- `AGENTS.md` + `CLAUDE.md` ganham seção curta "Fluxo de missão padrão" apontando para as fontes canônicas (sem repetir regras).

## Justificativa

- Separa **regras permanentes** (documento padrão único) das **regras da missão** (objetivo/escopo/checklist/evidências/resultado).
- Fluxo fixo de 6 etapas torna qualquer missão **auditável e comparável**.
- Agnosticismo de ferramenta garante sustentabilidade conforme novas IAs forem adotadas.

## Impacto

### Positivo
- Fim do drift de regras repetidas (uma única fonte).
- Missões enxutas, legíveis e atualizáveis por qualquer IA.
- Fluxo previsível e verificável (6 etapas com gates).

### Negativo / Riscos
- Documentos legados ainda referenciam formatos antigos (executor OpenCode) — mitigado mantendo-o intacto.
- A migração total das missões existentes para o novo formato é incremental (missões futuras usam o padrão).

### Arquivos Afetados
- `.opencodex/workflow.md` (novo)
- `.opencodex/rules/regras-permanentes.md` (novo)
- `.opencodex/chatJoe/missoes/modelo.md` (reescrito)
- `.opencodex/chatJoe/missoes/{implementacao-controlada,prd-mvp,roadmap,auditoria-read-only,bugfix,code-review,refatoracao}.md` (banner)
- `AGENTS.md`, `CLAUDE.md` (seção curta)

## Commits/PRs Relacionados

- A definir (PR desta frente, sem merge).

## Lições Aprendidas

- Regras repetidas em muitos documentos geram drift; documento único referenciado é a fonte sustentável.
- Template único + estados padronizados = qualquer IA localiza e atualiza sem contexto adicional.

## Checklist

- [x] Decisão registrada
- [x] Impacto documentado
- [x] Stakeholders informados (decisão do usuário em 2026-08-04)
- [x] Próximos passos definidos (implementar os documentos; AGENTS/CLAUDE; validação)
