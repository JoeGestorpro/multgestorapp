-- Migration 032 — Integridade do agendamento (Fase 3B.1)
--
-- 1. EXCLUDE constraint de sobreposição em barber_appointments (dupla reserva).
--    Fecha o TOCTOU a nível de banco: dois INSERT ativos sobrepostos para o MESMO
--    (company_id, collaborator_id) não podem coexistir. status cancelado/no_show
--    NÃO conflita (libera o horário). Linhas com starts_at/ends_at NULL (legadas)
--    nunca conflitam (tstzrange(NULL) = NULL → não sobrepõe).
--
-- 2. Tabela idempotency_keys — mecanismo reutilizável de idempotência HTTP (Core).
--    Guarda o snapshot da resposta por (scope, key) para replay sem duplicar.
--
-- Escopo: aplicada somente no banco de teste local. Produção: pendente de autorização.

-- Extensão necessária para EXCLUDE USING gist (operador de intervalo &&).
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. EXCLUDE constraint de sobreposição
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE barber_appointments
  DROP CONSTRAINT IF EXISTS barber_appointments_no_overlap;

ALTER TABLE barber_appointments
  ADD CONSTRAINT barber_appointments_no_overlap
  EXCLUDE USING gist (
    company_id     WITH =,
    collaborator_id WITH =,
    tstzrange(starts_at, ends_at) WITH &&
  )
  WHERE (status NOT IN ('canceled', 'no_show'));

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. Tabela de idempotência (Core, sem RLS — segue padrão de infra como outbox)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS idempotency_keys (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope_key      text NOT NULL,
  idempotency_key text NOT NULL,
  request_hash   text NOT NULL,
  response_code  integer,
  response_body  jsonb,
  created_at     timestamptz NOT NULL DEFAULT NOW(),
  UNIQUE (scope_key, idempotency_key)
);

-- Grants explícitos (defensivo; ALTER DEFAULT PRIVILEGES de 026 já cobre novas tabelas)
GRANT SELECT, INSERT, UPDATE ON idempotency_keys TO app_runtime;

-- Índice para lookup por scope+key (o UNIQUE já indexa; este cobre busca por key)
CREATE INDEX IF NOT EXISTS idx_idempotency_keys_key
  ON idempotency_keys (scope_key, idempotency_key);
