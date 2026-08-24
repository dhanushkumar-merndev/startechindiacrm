-- =============================================================================
-- Migration: Create opportunities table
-- Per AGENTS.md §26, §42, §43
-- =============================================================================

-- Opportunity Stage enum (§26)
CREATE TYPE opportunity_stage AS ENUM (
  'REQUIREMENT',
  'MEETING_SCHEDULED',
  'DEMO',
  'ESTIMATE_PREPARATION',
  'QUOTATION_SENT',
  'NEGOTIATION',
  'WON',
  'LOST'
);

CREATE SEQUENCE opportunity_display_id_seq START 1000;

CREATE TABLE opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_id TEXT UNIQUE DEFAULT 'STI-OPP-' || nextval('opportunity_display_id_seq')::text,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE RESTRICT,
  service_id UUID REFERENCES services(id),
  
  -- Core fields (§42)
  title TEXT NOT NULL,
  owner_id UUID REFERENCES profiles(id),
  stage opportunity_stage NOT NULL DEFAULT 'REQUIREMENT',
  estimated_value NUMERIC(15, 2),
  probability INT CHECK (probability >= 0 AND probability <= 100),
  expected_close_date DATE,
  budget NUMERIC(15, 2),
  
  -- Lost/Won tracking
  lost_reason TEXT,
  won_at TIMESTAMPTZ,
  lost_at TIMESTAMPTZ,
  
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER opportunities_updated_at
  BEFORE UPDATE ON opportunities
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_opportunities_contact_id ON opportunities(contact_id);
CREATE INDEX idx_opportunities_lead_id ON opportunities(lead_id);
CREATE INDEX idx_opportunities_owner_id ON opportunities(owner_id);
CREATE INDEX idx_opportunities_stage ON opportunities(stage);

-- Requirements (§43)
CREATE TABLE requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  business_goals TEXT,
  features TEXT,
  references_urls TEXT,
  budget_range TEXT,
  expected_deadline DATE,
  decision_maker TEXT,
  priority TEXT,
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER requirements_updated_at
  BEFORE UPDATE ON requirements
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
