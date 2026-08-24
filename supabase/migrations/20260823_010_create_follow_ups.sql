-- =============================================================================
-- Migration: Create follow-ups and meetings
-- Per AGENTS.md §27, §44, §45
-- =============================================================================

-- Follow-Up Status enum (§27)
CREATE TYPE follow_up_status AS ENUM (
  'SCHEDULED',
  'DUE',
  'COMPLETED',
  'RESCHEDULED',
  'MISSED',
  'CANCELLED'
);

-- Follow-Up Type enum (§45)
CREATE TYPE follow_up_type AS ENUM (
  'CALL',
  'EMAIL',
  'WHATSAPP',
  'MEETING',
  'DEMO',
  'DOCUMENT',
  'PAYMENT',
  'OTHER'
);

CREATE TABLE follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Polymorphic relations (can belong to lead OR opportunity)
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  
  -- Core fields (§45)
  type follow_up_type NOT NULL,
  status follow_up_status NOT NULL DEFAULT 'SCHEDULED',
  due_date TIMESTAMPTZ NOT NULL,
  notes TEXT,
  outcome TEXT,
  
  assigned_to UUID REFERENCES profiles(id),
  created_by UUID REFERENCES profiles(id),
  completed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Check constraint: must have either lead_id or opportunity_id
  CONSTRAINT has_target CHECK (lead_id IS NOT NULL OR opportunity_id IS NOT NULL)
);

CREATE TRIGGER follow_ups_updated_at
  BEFORE UPDATE ON follow_ups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_follow_ups_due_date ON follow_ups(due_date);
CREATE INDEX idx_follow_ups_assigned_to ON follow_ups(assigned_to);
CREATE INDEX idx_follow_ups_status ON follow_ups(status);

-- Meetings (§44)
CREATE TABLE meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  
  title TEXT NOT NULL,
  meeting_type TEXT NOT NULL, -- e.g., 'ONLINE', 'IN_PERSON'
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  participants JSONB DEFAULT '[]', -- Array of emails or names
  location TEXT, -- Address or Video URL
  agenda TEXT,
  notes TEXT,
  outcome TEXT,
  next_action TEXT,
  
  organizer_id UUID REFERENCES profiles(id),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT has_target CHECK (lead_id IS NOT NULL OR opportunity_id IS NOT NULL)
);

CREATE TRIGGER meetings_updated_at
  BEFORE UPDATE ON meetings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_meetings_start_time ON meetings(start_time);
CREATE INDEX idx_meetings_organizer_id ON meetings(organizer_id);
