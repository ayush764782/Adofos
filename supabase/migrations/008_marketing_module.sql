-- Migration: 008_marketing_module.sql

DROP TABLE IF EXISTS marketing_nurtures CASCADE;
DROP TABLE IF EXISTS marketing_outbound CASCADE;
DROP TABLE IF EXISTS marketing_captures CASCADE;
DROP TABLE IF EXISTS marketing_content CASCADE;
CREATE TABLE marketing_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by UUID REFERENCES user_profiles(id),
  channel TEXT NOT NULL,
  type TEXT NOT NULL,
  topic TEXT,
  angle TEXT,
  time_posted TIMESTAMPTZ,
  effort_minutes INTEGER,
  impressions INTEGER DEFAULT 0,
  unique_reach INTEGER DEFAULT 0,
  engagement INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  saves INTEGER DEFAULT 0,
  conversations_started INTEGER DEFAULT 0,
  ai_suggested BOOLEAN DEFAULT false,
  ai_confidence INTEGER CHECK (ai_confidence BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE marketing_captures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by UUID REFERENCES user_profiles(id),
  person_name TEXT NOT NULL,
  contact_info TEXT,
  contact_company TEXT,
  source_content_id UUID REFERENCES marketing_content(id),
  action TEXT,
  quality TEXT CHECK (quality IN ('Hot', 'Warm', 'Cold')),
  their_situation TEXT,
  next_move TEXT,
  ai_suggested BOOLEAN DEFAULT false,
  ai_confidence INTEGER CHECK (ai_confidence BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE marketing_outbound (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by UUID REFERENCES user_profiles(id),
  activity_type TEXT NOT NULL,
  target TEXT NOT NULL,
  trigger TEXT,
  angle TEXT,
  outcome TEXT,
  time_invested_minutes INTEGER,
  ai_suggested BOOLEAN DEFAULT false,
  ai_confidence INTEGER CHECK (ai_confidence BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE marketing_nurtures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by UUID REFERENCES user_profiles(id),
  person_name TEXT NOT NULL,
  stage TEXT,
  touch_type TEXT,
  response TEXT,
  days_since_touch INTEGER,
  sentiment TEXT CHECK (sentiment IN ('Hotter', 'Same', 'Colder', 'Stalled')),
  ai_suggested BOOLEAN DEFAULT false,
  ai_confidence INTEGER CHECK (ai_confidence BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE marketing_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_captures ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_outbound ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_nurtures ENABLE ROW LEVEL SECURITY;

-- Policies for marketing_content
CREATE POLICY "Users can view marketing_content in their company"
  ON marketing_content FOR SELECT
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert marketing_content in their company"
  ON marketing_content FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can update marketing_content in their company"
  ON marketing_content FOR UPDATE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can delete marketing_content in their company"
  ON marketing_content FOR DELETE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

-- Policies for marketing_captures
CREATE POLICY "Users can view marketing_captures in their company"
  ON marketing_captures FOR SELECT
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert marketing_captures in their company"
  ON marketing_captures FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can update marketing_captures in their company"
  ON marketing_captures FOR UPDATE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can delete marketing_captures in their company"
  ON marketing_captures FOR DELETE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

-- Policies for marketing_outbound
CREATE POLICY "Users can view marketing_outbound in their company"
  ON marketing_outbound FOR SELECT
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert marketing_outbound in their company"
  ON marketing_outbound FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can update marketing_outbound in their company"
  ON marketing_outbound FOR UPDATE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can delete marketing_outbound in their company"
  ON marketing_outbound FOR DELETE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

-- Policies for marketing_nurtures
CREATE POLICY "Users can view marketing_nurtures in their company"
  ON marketing_nurtures FOR SELECT
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert marketing_nurtures in their company"
  ON marketing_nurtures FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can update marketing_nurtures in their company"
  ON marketing_nurtures FOR UPDATE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can delete marketing_nurtures in their company"
  ON marketing_nurtures FOR DELETE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));
