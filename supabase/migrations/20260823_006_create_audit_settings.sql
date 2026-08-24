-- =============================================================================
-- Migration: Create audit logs and app settings
-- Per AGENTS.md §66, §62
-- =============================================================================

-- Audit logs table (§66)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  before_json JSONB,
  after_json JSONB,
  metadata_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for audit log queries
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Enable RLS
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Only Owner/Admin can read audit logs
CREATE POLICY "Admin can read audit_logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (is_admin());

-- Audit logs are insert-only from server-side (service role)
-- No UPDATE or DELETE policies — ordinary users cannot edit audit logs (§66)

-- ============================================================================
-- App Settings table (§62)
-- ============================================================================

CREATE TABLE app_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}',
  description TEXT,
  updated_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER app_settings_updated_at
  BEFORE UPDATE ON app_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read settings
CREATE POLICY "Authenticated can read settings"
  ON app_settings FOR SELECT
  TO authenticated
  USING (TRUE);

-- Only Owner can modify settings
CREATE POLICY "Owner can manage settings"
  ON app_settings FOR ALL
  TO authenticated
  USING (is_owner())
  WITH CHECK (is_owner());

-- ============================================================================
-- Services table (referenced by leads, opportunities, projects)
-- ============================================================================

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read services"
  ON services FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Admin can manage services"
  ON services FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Seed default services
INSERT INTO services (name, description, sort_order) VALUES
  ('Web Development', 'Website design and development', 1),
  ('Mobile App Development', 'iOS and Android application development', 2),
  ('Software Development', 'Custom software and CRM solutions', 3),
  ('UI/UX Design', 'User interface and experience design', 4),
  ('Digital Marketing', 'SEO, SEM, and social media marketing', 5),
  ('E-Commerce', 'Online store development and management', 6),
  ('Cloud Solutions', 'Cloud infrastructure and hosting', 7),
  ('IT Consulting', 'Technology consulting and advisory', 8);

-- ============================================================================
-- Seed default SLA settings
-- ============================================================================

INSERT INTO app_settings (key, value, description) VALUES
  ('sla_config', '{"first_contact_minutes": 60, "risk_threshold_minutes": 30, "breach_threshold_minutes": 0}', 'SLA configuration for lead response time'),
  ('lead_assignment', '{"default_mode": "MANUAL", "round_robin_enabled": false}', 'Lead assignment configuration'),
  ('quotation_config', '{"validity_days": 30, "tax_rate": 18, "currency": "INR"}', 'Default quotation settings');
