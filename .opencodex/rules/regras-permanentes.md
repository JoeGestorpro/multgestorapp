# Regras Permanentes — MultGestor

> **Documento único de referência.** As missões **não repetem** estas regras — apenas linkam este arquivo.
> Válido para qualquer agente (Claude Code, ChatGPT, Gemini, Codex, Cursor, OpenCode).
> Hierarquia de autoridade: [`AGENTS.md`](../../AGENTS.md) · Invariantes de produto: [`projetos/multgestor/constituicao.md`](../projetos/multgestor/constituicao.md)

## Produção

- Nunca tocar **produção** sem autorização humana explícita.
- Nunca rodar `DROP TABLE` / `DROP COLUMN` sem plano de rollback.
- Nunca apontar testes para o banco de produção (respeitar `guardAgainstProduction`).
- Nunca executar migration/deploy/push em produção sem autorização.

## Secrets / `.env`

- Nunca alterar `.env` sem confirmação.
- `.env` / secrets **nunca** vão para o git.
- Nunca logar tokens.
- Nunca expor tokens reais em respostas (ex.: GET de integrações).

## Deploy / Git

- Sem `push` / `merge` / `deploy` / `migration` sem autorização humana.
- Stage **seletivo**, arquivo por arquivo. Nunca `git add -A` / `git add .`.
- Nunca `git clean`, `git reset --hard`, `git stash`.
- Nunca criar/trocar de branch automaticamente — decisão humana.
- Uma missão por vez.

## Testes

- Nunca usar `--forceExit`.
- Nunca adicionar `skip` / `retry` / `timeout` para mascarar falha.
- Rodar a **suíte completa** na validação.

## Segurança multi-tenant

- `company_id` é a chave de isolamento. **Nunca** usar `owner_id` para isolar dados.
- Toda query em tabela tenant com `WHERE company_id = $1`; INSERT inclui `company_id`.
- Regra de negócio é validada no **backend** (frontend nunca é fonte confiável).
- Queries sempre **parametrizadas**; nunca interpolar SQL.
- Datas em **UTC** (banco e backend).

## Regras específicas (linkar, não duplicar)

- **Rotas expostas / abuso:** [`rules/route-protection-abuse-control.md`](route-protection-abuse-control.md) — as 4 perguntas (abuso? custo? rate limit? limite por tenant?) antes de "pronto".
- **Eventos:** [`rules/event-contracts.md`](event-contracts.md) — contratos de evento antes do código.

---

> Fonte de nível superior para invariantes de produto: [`projetos/multgestor/constituicao.md`](../projetos/multgestor/constituicao.md). Em conflito, prevalece a hierarquia de [`AGENTS.md`](../../AGENTS.md).
