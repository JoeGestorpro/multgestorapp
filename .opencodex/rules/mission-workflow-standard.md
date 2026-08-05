# Regra operacional — Fluxo padrão de missão e regras permanentes

> Estabelecido em 2026-08-04. **Vale para TODAS as frentes do MultGestor** (Claude Code e OpenCode).
> Substitui o costume de planos longos que misturavam implementação, testes, documentação e PR em um
> único documento. Toda missão segue o fluxo de 6 etapas e é registrada no formato enxuto.
>
> Referências: `.opencodex/templates/preflight-check.md` (protocolo de Pré-execução) ·
> `.opencodex/rules/constitution-knowledge-os.md` · `AGENTS.md` · `CLAUDE.md`.

---

## 1. Fluxo operacional padrão (6 etapas)

Toda missão avança por estas etapas **nesta ordem**. Ao concluir cada etapa, comunicar com `[INÍCIO/MEIO/FIM]` (protocolo de fase) e registrar a evidência no relatório da missão.

### Etapa 1 — Preparar
Confirmar antes de qualquer código:
- [ ] **Branch** combina com a missão (`git branch --show-current`).
- [ ] **Working tree** limpo de código (fora de `.opencodex/` e `docs/private/`).
- [ ] **Ambiente** local correto (variáveis de teste CI-equivalentes, sem `REDIS_URL` se não instalado).
- [ ] **Escopo** autorizado (o que está dentro e o que está fora).
- [ ] **Banco de teste** confirmado e acessível.
- [ ] **Produção bloqueada** (guard default-deny / nenhuma escrita em Supabase).

### Etapa 2 — Diagnosticar
- [ ] Explicar a **causa-raiz** (provada por leitura/reprodução, não por suposição).
- [ ] Classificar **Core ou Nicho** (problema reutilizável → Core; específico → módulo).
- [ ] Mostrar os **arquivos envolvidos**.
- [ ] **Não implementar ainda** (aguarda aprovação, salvo escopo já aprovado).

### Etapa 3 — Implementar
- [ ] Executar **somente o que foi aprovado**.
- [ ] Trabalhar em **pequenos blocos**.
- [ ] **Commits pequenos por causa-raiz** (git add seletivo, sem `-A`).

### Etapa 4 — Validar
- [ ] Rodar **todos os testes** (validação padrão da frente).
- [ ] Mostrar os **resultados numéricos**.
- [ ] Se algum falhar → **voltar para Implementar** (nunca mascarar com skip/retry/timeout/`--forceExit`).

### Etapa 5 — Registrar
- [ ] Atualizar a **auditoria** da missão.
- [ ] Atualizar a **documentação necessária** (docs, regras, ADRs).
- [ ] Registrar **decisões importantes**.

### Etapa 6 — Entregar
- [ ] Abrir **PR** (sem merge, salvo autorização explícita).
- [ ] Resumir claramente:
  - o que **foi feito**;
  - o que **falta**;
  - qual é a **próxima missão**.

---

## 2. Regras permanentes (NÃO repetir em cada missão)

Aplicam-se a toda missão, independentemente do escopo. Missões não as reescrevem — apenas as referenciam (`ver regras permanentes`).

- ❌ **Nunca tocar produção**: nenhuma escrita, migration, deploy ou comando que conecte banco/ambiente de produção sem autorização humana explícita.
- ❌ **Nunca alterar `backend/.env`** (e arquivos de segredo equivalentes).
- ❌ **Nunca fazer deploy** (push para main / trigger de deploy) sem autorização.
- ❌ **Nunca fazer merge de PR** sem autorização explícita.
- ❌ **Nunca usar `--forceExit`**, skip, retry cego ou aumento de timeout para mascarar falha de teste.
- ❌ **Nunca `git add -A`** — staging seletivo, por arquivo.
- ❌ **Nunca `git clean` / `git stash` / troca de branch automática** (comandos destrutivos ou de reescrita exigem decisão humana).
- ❌ **Nunca executar missão em branch errada**.
- ✅ **Parar e pedir ação humana** diante de risco real, destrutivo ou irreversível.
- ✅ **Migrations**: aplicadas **somente no banco de teste local**; aplicação em produção fica **pendente de autorização** e é registrada como pendência no relatório.

---

## 3. Formato de missão (enxuto)

Cada missão contém **apenas**:

| Campo | O que conter |
|---|---|
| **Objetivo** | O resultado esperado, em 1–2 frases. |
| **Escopo** | O que está incluído e o que está **excluído**. |
| **Checklist da etapa atual** | As tarefas da etapa corrente do fluxo (marcadas conforme avança). |
| **Evidências** | Gate de git, resultados numéricos de testes, provas de que produção não foi tocada. |
| **Resultado** | Fechamento explícito (`FIM — …`), o que falta e a próxima missão. |

Detalhe técnico de design (arquivos, SQL, abordagem) fica **no relatório/auditoria** da missão ou em ADR, não no corpo da missão.
