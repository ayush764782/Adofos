-- ============================================================
-- Migration 002: Seed Companies
-- ============================================================

INSERT INTO companies (name, slug)
VALUES 
  ('AdofLabs', 'adoflabs'),
  ('AdofMedia', 'adofmedia')
ON CONFLICT (slug) DO NOTHING;
