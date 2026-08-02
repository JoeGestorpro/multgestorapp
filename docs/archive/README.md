# Arquivamento — Política

Documentos que não são mais ativos migram para `docs/archive/` seguindo esta política. Inclui documentação de qualquer local do repo (ex.: `.opencodex/_inbox/`) — **somente documentação**, nunca código/scripts/ferramentas.

## Princípios

1. **Arquivar ≠ apagar.** O documento permanece no repositório (preservado via Git) e continua navegável no histórico.
2. **Todo arquivamento deve registrar o documento substituto.** Um documento só vai para o arquivo se houver um substituto identificado (novo documento, seção, ou decisão de não substituir — declarado explicitamente).
3. **Todo arquivamento registra: documento substituto + data + motivo.** Isso facilita auditorias futuras e evita "por que isso sumiu?".

## Status de documentos

| Status | Significado |
|---|---|
| `ACTIVE` | Vigente, referência atual |
| `REFERENCE` | Consulta; não é a fonte primária |
| `SUPERSEDED` | Substituído por outro documento (indicar qual) |
| `GENERATED` | Gerado por ferramenta/script (regenerável) |
| `DRAFT` | Rascunho, não oficial |
| `UNKNOWN` | Status não identificado — requer revisão |

## Regras

- **PROIBIDO** mover executáveis, scripts ou código para `docs/archive/`. O arquivo aceita **somente documentação**.
- Para arquivar, mover o arquivo para `docs/archive/` **e** atualizar o índice [`ARCHIVE-INDEX.md`](ARCHIVE-INDEX.md) com: documento, status, substituto, data e motivo.
- Preservar links: quando um documento for arquivado, apontar o link original para o substituto (stub/redirect) ou registrar a quebra no índice.

## Índice

O inventário dos documentos arquivados fica em [`ARCHIVE-INDEX.md`](ARCHIVE-INDEX.md).
