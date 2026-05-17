-- Migration: 012_cleanup_and_goals_update.sql
-- 1. Drop all old marketing tables that are no longer used
--    (data now lives in localStorage on the client)
-- 2. Add priority + progress_note to goals
-- 3. Clean up marketing_team_activity if it exists

-- ── Drop old marketing tables ─────────────────────────────────────────────────

DROP TABLE IF EXISTS marketing_team_activity CASCADE;
DROP TABLE IF EXISTS marketing_daily_logs CASCADE;
DROP TABLE IF EXISTS marketing_learnings CASCADE;
DROP TABLE IF EXISTS marketing_nurtures CASCADE;
DROP TABLE IF EXISTS marketing_outbound CASCADE;
DROP TABLE IF EXISTS marketing_captures CASCADE;
DROP TABLE IF EXISTS marketing_content CASCADE;

-- ── Goals: add priority and progress_note columns ────────────────────────────

ALTER TABLE goals
  ADD COLUMN IF NOT EXISTS goal_type TEXT NOT NULL DEFAULT 'daily'
    CHECK (goal_type IN ('daily', 'weekly', 'monthly')),
  ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES user_profiles(id),
  ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES goals(id),
  ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'medium'
    CHECK (priority IN ('high', 'medium', 'low')),
  ADD COLUMN IF NOT EXISTS progress_note TEXT;

-- ── Update goals RLS to allow company members to see all goals ────────────────
-- (already exists from 006, but re-create to be safe)

DROP POLICY IF EXISTS "goals_select" ON goals;
DROP POLICY IF EXISTS "goals_insert" ON goals;
DROP POLICY IF EXISTS "goals_update" ON goals;
DROP POLICY IF EXISTS "goals_delete" ON goals;

CREATE POLICY "goals_select"
  ON goals FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM user_companies WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "goals_insert"
  ON goals FOR INSERT
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM user_companies WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "goals_update"
  ON goals FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM user_companies WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "goals_delete"
  ON goals FOR DELETE
  USING (
    assigned_to = auth.uid()
  );

-- ── marketing_activity: new lightweight table for the overview page ───────────
-- Stores daily activity per user per company (inbound + outbound combined)
-- This replaces the old complex marketing tables with a simple log

CREATE TABLE IF NOT EXISTS marketing_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  -- Inbound
  posts_published INTEGER DEFAULT 0,
  blog_sessions INTEGER DEFAULT 0,
  email_sends INTEGER DEFAULT 0,
  total_engagements INTEGER DEFAULT 0,
  -- Outbound
  calls_made INTEGER DEFAULT 0,
  emails_sent INTEGER DEFAULT 0,
  linkedin_dms INTEGER DEFAULT 0,
  meetings_booked INTEGER DEFAULT 0,
  pipeline_value NUMERIC DEFAULT 0,
  -- Notes
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(company_id, user_id, activity_date)
);

ALTER TABLE marketing_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "marketing_activity_select"
  ON marketing_activity FOR SELECT
  USING (
    company_id IN (
      SELECT company_id FROM user_companies WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "marketing_activity_insert"
  ON marketing_activity FOR INSERT
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM user_companies WHERE user_id = auth.uid()
    )
    AND user_id = auth.uid()
  );

CREATE POLICY "marketing_activity_update"
  ON marketing_activity FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "marketing_activity_delete"
  ON marketing_activity FOR DELETE
  USING (user_id = auth.uid());
