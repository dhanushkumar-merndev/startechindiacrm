-- =============================================================================
-- Migration: Create leads and related tables
-- Per AGENTS.md §23-25, §39
-- =============================================================================

-- Lead Source enum (§23)
CREATE TYPE lead_source AS ENUM (
  'WEBSITE',
  'META_FACEBOOK',
  'META_INSTAGRAM',
  'REFERRAL',
  'PHONE',
  'WHATSAPP',
  'WALK_IN',
  'MANUAL',
  'OTHER'
);

-- Lead Status enum (§25)
CREATE TYPE lead_status AS ENUM (
  'NEW',
  'CONTACT_ATTEMPTED',
  'CONTACTED',
  'QUALIFIED',
  'DISQUALIFIED',
  'CONVERTED',
  'LOST'
);

-- SLA State enum (§40)
CREATE TYPE sla_state AS ENUM (
  'OK',
  'RISK',
  'BREACHED'
);

CREATE SEQUENCE lead_display_id_seq START 1000;

CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_id TEXT UNIQUE DEFAULT 'STI-LD-' || nextval('lead_display_id_seq')::text,
  contact_id UUID REFERENCES contacts(id) ON DELETE RESTRICT,
  
  -- Core fields (§24)
  source lead_source NOT NULL DEFAULT 'MANUAL',
  status lead_status NOT NULL DEFAULT 'NEW',
  sla_state sla_state NOT NULL DEFAULT 'OK',
  
  -- Optional sales info
  service_id UUID REFERENCES services(id),
  requirement_summary TEXT,
  budget_range TEXT,
  preferred_contact_method TEXT,
  
  -- Marketing/Attribution metadata (§23, §33)
  source_detail TEXT,
  campaign_name TEXT,
  campaign_external_id TEXT,
  ad_name TEXT,
  ad_external_id TEXT,
  form_name TEXT,
  form_external_id TEXT,
  external_lead_id TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  landing_url TEXT,
  referrer_url TEXT,
  
  -- Assignment (§39)
  assigned_to UUID REFERENCES profiles(id),
  team_id UUID REFERENCES teams(id),
  
  -- Tracking
  created_by UUID REFERENCES profiles(id),
  assigned_at TIMESTAMPTZ,
  first_contacted_at TIMESTAMPTZ,
  converted_at TIMESTAMPTZ,
  lost_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_leads_contact_id ON leads(contact_id);
CREATE INDEX idx_leads_assigned_to ON leads(assigned_to);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);

-- Lead Notes
CREATE TABLE lead_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id),
  content TEXT NOT NULL,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER lead_notes_updated_at
  BEFORE UPDATE ON lead_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Lead Activities (Timeline)
CREATE TABLE lead_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES profiles(id),
  activity_type TEXT NOT NULL,
  description TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_lead_activities_lead_id ON lead_activities(lead_id);

-- Assignment Rules (§39)
CREATE TABLE assignment_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  rule_type TEXT NOT NULL, -- 'SERVICE', 'SOURCE', 'ROUND_ROBIN'
  condition_json JSONB NOT NULL,
  assign_to_user_id UUID REFERENCES profiles(id),
  assign_to_team_id UUID REFERENCES teams(id),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER assignment_rules_updated_at
  BEFORE UPDATE ON assignment_rules
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
