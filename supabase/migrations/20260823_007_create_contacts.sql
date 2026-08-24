-- =============================================================================
-- Migration: Create contacts table
-- Per AGENTS.md §20, §41
-- =============================================================================

CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  phone_normalized TEXT, -- §22 Duplicate Handling
  email TEXT,
  email_normalized TEXT, -- §22 Duplicate Handling
  company TEXT,
  location TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Unique constraints for duplicate detection (§22)
-- Using NULLS NOT DISTINCT would be ideal for PG15+, but we use unique indexes with coalesce or just standard indexes for search.
-- We don't enforce strict DB uniqueness because a user might want to deliberately create a duplicate if needed, 
-- but we will use these for matching.
CREATE INDEX idx_contacts_phone_normalized ON contacts(phone_normalized);
CREATE INDEX idx_contacts_email_normalized ON contacts(email_normalized);
CREATE INDEX idx_contacts_name ON contacts(name);

CREATE TRIGGER contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Note: RLS will be applied in 011_rls_policies_crm.sql
