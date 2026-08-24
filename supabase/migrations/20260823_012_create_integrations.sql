-- =============================================================================
-- Migration: Integrations
-- Per AGENTS.md §32-37, §94
-- =============================================================================

-- Integration Status enum
CREATE TYPE integration_status AS ENUM (
  'ACTIVE',
  'INACTIVE',
  'ERROR',
  'PENDING_AUTH'
);

-- Event Processing Status enum (§37)
CREATE TYPE event_processing_status AS ENUM (
  'PENDING',
  'PROCESSING',
  'SUCCEEDED',
  'FAILED',
  'RETRYING',
  'DEAD'
);

-- Connections
CREATE TABLE integration_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL, -- e.g., 'META', 'WEBSITE', 'BREVO'
  name TEXT NOT NULL,
  status integration_status NOT NULL DEFAULT 'INACTIVE',
  credentials JSONB, -- Stored encrypted in application layer if possible, or via Supabase vault
  metadata JSONB, -- Access tokens, scopes, page IDs
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Prevent multiple connections for the same primary provider page if necessary
  CONSTRAINT unique_provider_name UNIQUE (provider, name)
);

CREATE TRIGGER integration_connections_updated_at
  BEFORE UPDATE ON integration_connections
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Meta specific mapping tables
CREATE TABLE meta_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id UUID NOT NULL REFERENCES integration_connections(id) ON DELETE CASCADE,
  page_id TEXT NOT NULL UNIQUE,
  page_name TEXT NOT NULL,
  access_token TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE meta_forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES meta_pages(id) ON DELETE CASCADE,
  form_id TEXT NOT NULL UNIQUE,
  form_name TEXT NOT NULL,
  service_id UUID REFERENCES services(id), -- Default service for this form
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE integration_field_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID NOT NULL REFERENCES meta_forms(id) ON DELETE CASCADE,
  provider_field TEXT NOT NULL,
  crm_field TEXT NOT NULL, -- e.g., 'name', 'phone', 'email', 'requirement_summary'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT unique_form_field UNIQUE (form_id, provider_field)
);

-- Idempotency and Webhook Events (§35, §37)
CREATE TABLE integration_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id UUID REFERENCES integration_connections(id) ON DELETE SET NULL,
  provider TEXT NOT NULL,
  external_event_id TEXT NOT NULL, -- Idempotency key
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  status event_processing_status NOT NULL DEFAULT 'PENDING',
  error_message TEXT,
  retry_count INT NOT NULL DEFAULT 0,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT unique_provider_event UNIQUE (provider, external_event_id)
);

CREATE TRIGGER integration_events_updated_at
  BEFORE UPDATE ON integration_events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_integration_events_status ON integration_events(status);

-- RLS
ALTER TABLE integration_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE meta_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE meta_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_field_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_events ENABLE ROW LEVEL SECURITY;

-- Admins can view/manage integrations
CREATE POLICY "Admins can manage integration connections"
  ON integration_connections FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admins can manage meta pages"
  ON meta_pages FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admins can manage meta forms"
  ON meta_forms FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admins can manage field mappings"
  ON integration_field_mappings FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admins can view integration events"
  ON integration_events FOR SELECT TO authenticated
  USING (is_admin());
  
-- Service role handles inserts to integration_events (no client access)
