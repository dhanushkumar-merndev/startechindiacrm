-- =============================================================================
-- Migration: Application Settings
-- Per AGENTS.md §10
-- =============================================================================

CREATE TABLE app_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  is_public BOOLEAN NOT NULL DEFAULT FALSE, -- e.g., if needed by unauthenticated parts
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER app_settings_updated_at
  BEFORE UPDATE ON app_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Seed Default Settings
INSERT INTO app_settings (key, value, description, is_public) VALUES
('company_info', '{"name": "Star Tech India", "address": "", "phone": "", "email": ""}', 'Company information used in quotations and invoices.', true),
('default_currency', '{"code": "INR", "symbol": "₹"}', 'Default currency for financial records.', true),
('sla_config', '{"warning_hours": 24, "breach_hours": 48}', 'SLA timing for lead response.', false);

-- RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public settings are viewable by everyone"
  ON app_settings FOR SELECT
  USING (is_public = true);

CREATE POLICY "Authenticated users can view all settings"
  ON app_settings FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Only Owners and Admins can update settings"
  ON app_settings FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());
