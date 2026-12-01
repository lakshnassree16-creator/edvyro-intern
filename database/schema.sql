-- FirstStep Internship Board - PostgreSQL Schema (Supabase compatible)
-- Run this script in the Supabase SQL Editor before running seed.sql.

CREATE TABLE IF NOT EXISTS internships (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  company VARCHAR(150) NOT NULL,
  domain VARCHAR(100) NOT NULL,
  location VARCHAR(120) NOT NULL,
  mode VARCHAR(20) NOT NULL CHECK (mode IN ('Remote', 'Hybrid', 'On-site')),
  duration VARCHAR(60) NOT NULL,
  skills TEXT[] NOT NULL CHECK (cardinality(skills) > 0),
  description TEXT NOT NULL,
  openings INTEGER NOT NULL CHECK (openings > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_internship_title_company UNIQUE (title, company)
);

-- Indexes to speed up domain filtering, mode filtering, and chronological listing
CREATE INDEX IF NOT EXISTS idx_internships_domain ON internships (domain);
CREATE INDEX IF NOT EXISTS idx_internships_mode ON internships (mode);
CREATE INDEX IF NOT EXISTS idx_internships_created_at ON internships (created_at DESC);

-- Internship interest registrations table
CREATE TABLE IF NOT EXISTS registrations (
  id SERIAL PRIMARY KEY,
  internship_id INTEGER NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
  applicant_name VARCHAR(120) NOT NULL,
  applicant_email VARCHAR(180) NOT NULL,
  relevant_skills TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_registration_per_internship UNIQUE (internship_id, applicant_email)
);

CREATE INDEX IF NOT EXISTS idx_registrations_internship_id ON registrations (internship_id);
