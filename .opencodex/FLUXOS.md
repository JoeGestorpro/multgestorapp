# Fluxos — Navegação por Situação

Em vez de pensar em pastas, pense no que você veio fazer. Escolha seu fluxo abaixo.

---

## FLUXO 1 — Primeira vez no projeto

[[00-HOME]]
  ↓
[[MAPA-DAS-PASTAS.md]] — entende o papel de cada pasta
  ↓
[[GLOSSARIO.md]] — traduz termos desconhecidos
  ↓
[[00-HOME]] — visão geral do projeto
  ↓
[[01-MAPA-GERAL]] — navegação completa por camadas

---

## FLUXO 2 — Corrigir um bug

[[00-HOME]]
  ↓
[[queue/current-task.md]] — vê a missão atual
  ↓
[[projetos/multgestor/status-atual]] — entende o estado do projeto
  ↓
[[rules/auditor-flow.md]] — fluxo de auditoria para correções
  ↓
Arquivos afetados (código) — faz a correção
  ↓
Testes — verifica a correção
  ↓
[[auditorias/multgestor/visao-geral]] — registra auditoria

---

## FLUXO 3 — Criar uma funcionalidade

[[00-HOME]]
  ↓
[[areas/produto-roadmap/visao-geral]] — Product Brain
  ↓
[[areas/produto-roadmap/feature-genome/visao-geral]] — PRD Library
  ↓
[[decisoes/visao-geral]] — ADRs (decisões arquiteturais)
  ↓
[[Base de Conhecimento]] — Technical Brain (stack e padrões)
  ↓
[[Banco de Dados - Índice]] — banco de dados
  ↓
[[Backend - Índice]] — backend
  ↓
[[Frontend - Índice]] — frontend
  ↓
Testes — unitários + integração
  ↓
[[Deploy e Produção - Índice]] — deploy
  ↓
[[auditorias/multgestor/visao-geral]] — registra auditoria

---

## FLUXO 4 — Nova IA ou agente

[[00-HOME]]
  ↓
[[CONVENCOES.md]] — regras de contribuição
  ↓
[[rules/]] — regras vinculantes que o agente deve seguir
  ↓
[[templates/]] — modelos de documento para o agente usar
  ↓
[[prompts/]] — comandos prontos para IA
  ↓
[[agents/]] — definições de agentes existentes (referência)
  ↓
[[projetos/joefelipe-agent/inicio]] — AI Brain (índice completo)
  ↓
Execução — o agente executa sua missão
  ↓
[[auditorias/multgestor/visao-geral]] — auditoria pós-execução

---

## FLUXO 5 — Deploy / produção

[[00-HOME]]
  ↓
[[ops/playbooks.md]] — playbooks operacionais
  ↓
[[Deploy e Produção - Índice]] — estratégia de deploy
  ↓
[[projetos/multgestor/ci-cd]] — pipeline de CI/CD
  ↓
[[Banco de Dados - Índice]] — migrations (se aplicável)
  ↓
Execução do deploy
  ↓
[[projetos/multgestor/status-atual]] — verifica estado pós-deploy
  ↓
[[auditorias/multgestor/visao-geral]] — auditoria

---

## FLUXO 6 — Auditoria / verificação

[[00-HOME]]
  ↓
[[queue/current-task.md]] — missão que está sendo auditada
  ↓
[[rules/auditor-flow.md]] — fluxo de auditoria
  ↓
[[templates/preflight-check.md]] — checklist de verificação
  ↓
Execução da auditoria
  ↓
[[auditorias/multgestor/visao-geral]] — registra relatório

---

## FLUXO 7 — Segurança

[[00-HOME]]
  ↓
[[Seguranca - Índice]] — política de segurança
  ↓
[[projetos/multgestor/rls]] — Row Level Security
  ↓
[[projetos/multgestor/rate-limit]] — rate limiting
  ↓
[[rules/route-protection-abuse-control.md]] — proteção de rotas
  ↓
[[areas/seguranca/rotacao-segredos]] — rotação de secrets
  ↓
[[rules/constitution-knowledge-os]] — regras de segurança invioláveis (§3)
  ↓
[[auditorias/multgestor/visao-geral]] — registra verificação de segurança

---

> Não encontrou seu fluxo? Comece pelo [[00-HOME]] e navegue pelo [[01-MAPA-GERAL]].
> Consulte [[projetos/multgestor/grafo-conhecimento]] para o mapa completo de relacionamentos entre documentos.
