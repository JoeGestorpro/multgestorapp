# Workflow de Missão — MultGestor

> Uma página. O ciclo de vida de qualquer missão, independente da ferramenta (Claude Code, ChatGPT, Gemini, Codex, Cursor, OpenCode).
> Regras permanentes: [`rules/regras-permanentes.md`](rules/regras-permanentes.md) · Template de missão: [`chatJoe/missoes/modelo.md`](chatJoe/missoes/modelo.md)

## Como nasce uma missão

- Toda missão tem **ID sequencial** (`MISSAO-001`, `MISSAO-002`, …), independente do nome.
- Usa o template único [`chatJoe/missoes/modelo.md`](chatJoe/missoes/modelo.md) (seções `01-Objetivo` … `06-Resultado`).
- O corpo da missão **não repete** regras permanentes — apenas linka [`rules/regras-permanentes.md`](rules/regras-permanentes.md).

## Fluxo de 6 etapas (obrigatório)

```
01-Preparar
      ↓
02-Diagnosticar
      ↓
03-Implementar
      ↓
04-Validar
      ↓
05-Registrar
      ↓
06-Entregar
```

### 01-Preparar
- [ ] Confirmar a **branch** (não criar/trocar sozinho — decisão humana).
- [ ] Confirmar o **ambiente** (Windows + PowerShell; nenhum comando Unix sem confirmação).
- [ ] Confirmar o **escopo** (dentro/fora) da missão.
- [ ] Confirmar o **banco de teste** (nunca o banco de produção).
- [ ] Confirmar **produção bloqueada** (nada em produção nesta missão).
- **Gate:** qualquer item não confirmado → parar e perguntar ao humano.

### 02-Diagnosticar
- [ ] Explicar a **causa-raiz** do problema.
- [ ] Classificar **Core vs Nicho** (fonte: `projetos/multgestor/arquitetura-canonica/05-fronteiras-core-nicho.md`).
- [ ] Listar os **arquivos envolvidos**.
- **NÃO implementar ainda.**

### 03-Implementar
- [ ] Executar somente o que foi **aprovado**.
- [ ] Trabalhar em **pequenos blocos**.
- [ ] **Commits pequenos, por causa-raiz**.
- [ ] Stage **seletivo** (nunca `git add -A`/`.`).

### 04-Validar
- [ ] Rodar **todos os testes**.
- [ ] Mostrar os resultados.
- **Falhou → voltar a 03-Implementar** (loop). Só avança com a suíte verde.

### 05-Registrar
- [ ] Atualizar a **auditoria** (`.opencodex/auditorias/`).
- [ ] Atualizar a **documentação** necessária.
- [ ] Registrar **decisões** importantes (`.opencodex/decisoes/`).

### 06-Entregar
- [ ] **Abrir PR** (não fazer merge — decisão humana separada).
- [ ] Resumir claramente: **o que foi feito** · **o que falta** · **qual é a próxima missão**.

## Quem faz o quê

| Momento | Responsável |
|---|---|
| **Cria** a missão | Humano ou agente (com o template único) |
| **Executa** | Agente (implementação) |
| **Valida** | Agente (testes) + humano quando necessário |
| **Aprova** | Humano (merge/deploy são decisões humanas) |
| **Encerra** | Agente (fecha a missão, registra auditoria/decisões) |

> Regra: **uma missão por vez.** Nenhuma missão começa com outra em andamento.
