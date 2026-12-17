-- =============================================================================
-- Crystal People (Lite) — Supabase PostgreSQL Schema
-- Run this script in your Supabase Dashboard -> SQL Editor.
-- =============================================================================

-- Enable pgcrypto for UUID generation if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Optional Helper Table: employees
-- Stores Crystal Group's 20-person team directory. The frontend can also use
-- the bundled directory in `src/data/teamMembers.js` and optionally sync here.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.employees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  avatar_color TEXT NOT NULL DEFAULT '#0c91e6',
  joined_month TEXT NOT NULL DEFAULT '2024-01',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 2. Core Table: monthly_reviews
-- One row per employee per review_month (enforced via unique index).
-- Stores both the manager's submitted comment and optional AI-polished draft.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.monthly_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  employee_role TEXT NOT NULL,
  review_month TEXT NOT NULL CHECK (review_month ~ '^\d{4}-\d{2}$'),
  output_quality INTEGER NOT NULL CHECK (output_quality BETWEEN 1 AND 5),
  attendance INTEGER NOT NULL CHECK (attendance BETWEEN 1 AND 5),
  teamwork INTEGER NOT NULL CHECK (teamwork BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  ai_polished_comment TEXT,
  reviewer_name TEXT NOT NULL DEFAULT 'Maya Lin (Manager)',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prevent duplicate reviews for the same employee in the same month;
-- enables clean upsert behavior when a manager updates a month's check-in.
CREATE UNIQUE INDEX IF NOT EXISTS idx_monthly_reviews_employee_month
  ON public.monthly_reviews (employee_id, review_month);

-- Helpful query indexes for Manager Dashboard & Employee Timeline lookups
CREATE INDEX IF NOT EXISTS idx_monthly_reviews_month
  ON public.monthly_reviews (review_month DESC);

CREATE INDEX IF NOT EXISTS idx_monthly_reviews_employee_id
  ON public.monthly_reviews (employee_id, review_month DESC);

-- Auto-update updated_at timestamp on edits
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_monthly_reviews_updated_at ON public.monthly_reviews;
CREATE TRIGGER trg_monthly_reviews_updated_at
  BEFORE UPDATE ON public.monthly_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. Row Level Security (RLS) Notes for Prototype vs. Production
-- -----------------------------------------------------------------------------
-- For this internal demo/prototype using the Supabase anon key without external
-- auth, we enable RLS with permissive prototype policies so the app can read,
-- seed, insert, and update reviews cleanly out-of-the-box.
--
-- PRODUCTION HARDENING:
-- Before deploying externally, replace these policies with Supabase Auth JWT
-- checks, e.g.:
--   - Managers (auth.jwt()->>'role' = 'manager') can INSERT/UPDATE/SELECT all.
--   - Employees (auth.uid()::text = employee_id) can SELECT only their own rows.
-- -----------------------------------------------------------------------------
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Prototype allow all on employees" ON public.employees;
CREATE POLICY "Prototype allow all on employees"
  ON public.employees
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Prototype allow all on monthly_reviews" ON public.monthly_reviews;
CREATE POLICY "Prototype allow all on monthly_reviews"
  ON public.monthly_reviews
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);
