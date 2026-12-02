-- Migration 003: Add additive fields and indexes to existing public.internships table
-- Execution order: 3 of 4
-- Safe to run multiple times (idempotent). Preserves all existing columns and records.

ALTER TABLE public.internships
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.internships
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_internships_domain_lower ON public.internships (LOWER(domain));
CREATE INDEX IF NOT EXISTS idx_internships_is_active ON public.internships (is_active);
