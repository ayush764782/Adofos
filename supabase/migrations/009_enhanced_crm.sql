-- Migration: 009_enhanced_crm.sql

DROP TABLE IF EXISTS lead_conversations CASCADE;
DROP TABLE IF EXISTS leads CASCADE;

CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES user_profiles(id),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  whatsapp TEXT,
  linkedin_url TEXT,
  company_name TEXT,
  title TEXT,
  source_channel TEXT,
  source_content_id UUID REFERENCES marketing_content(id),
  referrer_id UUID REFERENCES user_profiles(id),
  capture_action TEXT,
  company_stage TEXT,
  team_size INTEGER,
  current_pain TEXT,
  current_tools TEXT,
  decision_makers TEXT,
  budget_signal TEXT,
  timeline TEXT,
  quality TEXT CHECK (quality IN ('Hot', 'Warm', 'Cold')),
  quality_reason TEXT,
  stage TEXT CHECK (stage IN ('New', 'Qualified', 'Demo Done', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost', 'Nurture')),
  value INTEGER,
  probability INTEGER CHECK (probability BETWEEN 0 AND 100),
  next_action TEXT,
  next_action_date DATE,
  close_reason TEXT,
  close_lost_date DATE,
  reengage_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE lead_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id),
  touch_type TEXT CHECK (touch_type IN ('call', 'email', 'dm', 'meeting', 'demo', 'proposal_sent', 'negotiation', 'whatsapp', 'other')),
  touch_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  their_response TEXT,
  objections TEXT[],
  next_step TEXT,
  next_step_date DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_conversations ENABLE ROW LEVEL SECURITY;

-- Policies for leads
CREATE POLICY "Users can view leads in their company"
  ON leads FOR SELECT
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert leads in their company"
  ON leads FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can update leads in their company"
  ON leads FOR UPDATE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can delete leads in their company"
  ON leads FOR DELETE
  USING (company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid()));

-- Policies for lead_conversations
CREATE POLICY "Users can view lead_conversations in their company"
  ON lead_conversations FOR SELECT
  USING (lead_id IN (SELECT id FROM leads WHERE company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid())));

CREATE POLICY "Users can insert lead_conversations in their company"
  ON lead_conversations FOR INSERT
  WITH CHECK (lead_id IN (SELECT id FROM leads WHERE company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid())));

CREATE POLICY "Users can update lead_conversations in their company"
  ON lead_conversations FOR UPDATE
  USING (lead_id IN (SELECT id FROM leads WHERE company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid())));

CREATE POLICY "Users can delete lead_conversations in their company"
  ON lead_conversations FOR DELETE
  USING (lead_id IN (SELECT id FROM leads WHERE company_id IN (SELECT company_id FROM user_companies WHERE user_id = auth.uid())));
