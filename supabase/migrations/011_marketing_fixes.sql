-- Migration: 011_marketing_fixes.sql

/* =========================================================================
   MARKETING CONTENT TABLE
   =========================================================================
   EXISTING COLUMNS:
   - id UUID PRIMARY KEY
   - company_id UUID FK companies(id)
   - created_by UUID FK user_profiles(id)
   - channel TEXT NOT NULL
   - type TEXT NOT NULL
   - topic TEXT
   - angle TEXT
   - time_posted TIMESTAMPTZ
   - effort_minutes INTEGER
   - impressions INTEGER DEFAULT 0
   - unique_reach INTEGER DEFAULT 0
   - engagement INTEGER DEFAULT 0
   - clicks INTEGER DEFAULT 0
   - saves INTEGER DEFAULT 0
   - conversations_started INTEGER DEFAULT 0
   - ai_suggested BOOLEAN
   - ai_confidence INTEGER
   - created_at TIMESTAMPTZ

   MISSING COLUMNS:
   - stage TEXT
   - target_audience TEXT
   - time_spent_minutes INTEGER
   - what_worked TEXT
   - what_didnt TEXT
   - mistakes_made TEXT
   - lessons_learned TEXT
   - next_action TEXT
   - next_action_date DATE
*/

ALTER TABLE marketing_content 
  ADD COLUMN IF NOT EXISTS stage TEXT,
  ADD COLUMN IF NOT EXISTS target_audience TEXT,
  ADD COLUMN IF NOT EXISTS time_spent_minutes INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS what_worked TEXT,
  ADD COLUMN IF NOT EXISTS what_didnt TEXT,
  ADD COLUMN IF NOT EXISTS mistakes_made TEXT,
  ADD COLUMN IF NOT EXISTS lessons_learned TEXT,
  ADD COLUMN IF NOT EXISTS next_action TEXT,
  ADD COLUMN IF NOT EXISTS next_action_date DATE;


/* =========================================================================
   MARKETING CAPTURES TABLE
   =========================================================================
   EXISTING COLUMNS:
   - id UUID PRIMARY KEY
   - company_id UUID FK companies(id)
   - created_by UUID FK user_profiles(id)
   - person_name TEXT NOT NULL
   - contact_info TEXT
   - contact_company TEXT
   - source_content_id UUID FK marketing_content(id)
   - action TEXT
   - quality TEXT
   - their_situation TEXT
   - next_move TEXT
   - ai_suggested BOOLEAN
   - ai_confidence INTEGER
   - created_at TIMESTAMPTZ

   MISSING COLUMNS:
   - category TEXT
   - what_they_said TEXT
   - moved_to_crm BOOLEAN
*/

ALTER TABLE marketing_captures 
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS what_they_said TEXT,
  ADD COLUMN IF NOT EXISTS moved_to_crm BOOLEAN DEFAULT false;


/* =========================================================================
   MARKETING OUTBOUND TABLE
   =========================================================================
   EXISTING COLUMNS:
   - id UUID PRIMARY KEY
   - company_id UUID FK companies(id)
   - created_by UUID FK user_profiles(id)
   - activity_type TEXT NOT NULL
   - target TEXT NOT NULL
   - trigger TEXT
   - angle TEXT
   - outcome TEXT
   - time_invested_minutes INTEGER
   - ai_suggested BOOLEAN
   - ai_confidence INTEGER
   - created_at TIMESTAMPTZ

   MISSING COLUMNS:
   - None identified
*/
-- No ALTER TABLE needed for marketing_outbound right now.


/* =========================================================================
   NEW TRACKING TABLES (Daily Logs, Learnings, Team Activity)
   =========================================================================
*/

-- marketing_daily_logs
CREATE TABLE IF NOT EXISTS marketing_daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id),
  log_date DATE NOT NULL,
  morning_plan TEXT[],
  evening_review TEXT,
  productivity_score INTEGER CHECK (productivity_score BETWEEN 1 AND 10),
  energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 10),
  blockers TEXT,
  wins TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(company_id, user_id, log_date)
);

-- marketing_learnings
CREATE TABLE IF NOT EXISTS marketing_learnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id),
  week_start_date DATE NOT NULL,
  what_worked TEXT[],
  what_didnt TEXT[],
  mistakes TEXT[],
  lessons TEXT[],
  next_week_actions TEXT[],
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(company_id, user_id, week_start_date)
);

-- marketing_team_activity
CREATE TABLE IF NOT EXISTS marketing_team_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id),
  activity_date DATE NOT NULL,
  member_id UUID REFERENCES user_profiles(id),
  posts_count INTEGER DEFAULT 0,
  time_total INTEGER DEFAULT 0,
  connections_count INTEGER DEFAULT 0,
  hot_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE marketing_daily_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_learnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_team_activity ENABLE ROW LEVEL SECURITY;

-- Policies for marketing_daily_logs
CREATE POLICY "Users can view marketing_daily_logs in their company" ON marketing_daily_logs FOR SELECT USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
CREATE POLICY "Users can insert marketing_daily_logs in their company" ON marketing_daily_logs FOR INSERT WITH CHECK (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
CREATE POLICY "Users can update marketing_daily_logs in their company" ON marketing_daily_logs FOR UPDATE USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
CREATE POLICY "Users can delete marketing_daily_logs in their company" ON marketing_daily_logs FOR DELETE USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

-- Policies for marketing_learnings
CREATE POLICY "Users can view marketing_learnings in their company" ON marketing_learnings FOR SELECT USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
CREATE POLICY "Users can insert marketing_learnings in their company" ON marketing_learnings FOR INSERT WITH CHECK (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
CREATE POLICY "Users can update marketing_learnings in their company" ON marketing_learnings FOR UPDATE USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
CREATE POLICY "Users can delete marketing_learnings in their company" ON marketing_learnings FOR DELETE USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

-- Policies for marketing_team_activity
CREATE POLICY "Users can view marketing_team_activity in their company" ON marketing_team_activity FOR SELECT USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
CREATE POLICY "Users can insert marketing_team_activity in their company" ON marketing_team_activity FOR INSERT WITH CHECK (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
CREATE POLICY "Users can update marketing_team_activity in their company" ON marketing_team_activity FOR UPDATE USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
CREATE POLICY "Users can delete marketing_team_activity in their company" ON marketing_team_activity FOR DELETE USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
