-- =============================================================================
-- Migration: Quotations
-- Per AGENTS.md §46
-- =============================================================================

-- Quotation Status enum (§46)
CREATE TYPE quotation_status AS ENUM (
  'DRAFT',
  'INTERNAL_REVIEW',
  'SENT',
  'ACCEPTED',
  'REJECTED',
  'EXPIRED',
  'REVISED'
);

CREATE SEQUENCE quotation_number_seq START 1000;

-- Quotations (Header)
CREATE TABLE quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_number TEXT UNIQUE DEFAULT 'STI-QT-' || nextval('quotation_number_seq')::text,
  
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE RESTRICT,
  service_id UUID REFERENCES services(id),
  
  current_version INT NOT NULL DEFAULT 1,
  valid_until DATE,
  
  status quotation_status NOT NULL DEFAULT 'DRAFT',
  
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER quotations_updated_at
  BEFORE UPDATE ON quotations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Quotation Versions (History tracking per §46)
CREATE TABLE quotation_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
  version INT NOT NULL,
  
  subtotal NUMERIC(15, 2) NOT NULL DEFAULT 0,
  discount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  tax NUMERIC(15, 2) NOT NULL DEFAULT 0,
  total NUMERIC(15, 2) NOT NULL DEFAULT 0,
  
  terms TEXT,
  notes TEXT,
  
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT unique_quotation_version UNIQUE (quotation_id, version)
);

-- Quotation Line Items
CREATE TABLE quotation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_version_id UUID NOT NULL REFERENCES quotation_versions(id) ON DELETE CASCADE,
  
  description TEXT NOT NULL,
  quantity NUMERIC(10, 2) NOT NULL DEFAULT 1,
  rate NUMERIC(15, 2) NOT NULL,
  discount NUMERIC(15, 2) DEFAULT 0,
  tax NUMERIC(15, 2) DEFAULT 0,
  total NUMERIC(15, 2) NOT NULL,
  
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS Policies
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotation_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotation_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view quotations based on permissions"
  ON quotations FOR SELECT TO authenticated
  USING (
    has_permission('quotations:view_all') OR 
    (has_permission('quotations:view') AND created_by = get_current_profile_id())
  );

CREATE POLICY "Users with create permission can insert quotations"
  ON quotations FOR INSERT TO authenticated
  WITH CHECK (has_permission('quotations:create'));

CREATE POLICY "Users with edit permission can update quotations"
  ON quotations FOR UPDATE TO authenticated
  USING (
    has_permission('quotations:edit') AND (
      has_permission('quotations:view_all') OR 
      created_by = get_current_profile_id()
    )
  )
  WITH CHECK (has_permission('quotations:edit'));

-- Versions follow the parent quotation
CREATE POLICY "Users can view versions of quotations they can view"
  ON quotation_versions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM quotations WHERE quotations.id = quotation_versions.quotation_id));

CREATE POLICY "Users can manage versions of quotations they can edit"
  ON quotation_versions FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM quotations WHERE quotations.id = quotation_versions.quotation_id))
  WITH CHECK (EXISTS (SELECT 1 FROM quotations WHERE quotations.id = quotation_versions.quotation_id));

-- Items follow the parent version
CREATE POLICY "Users can view items of versions they can view"
  ON quotation_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM quotation_versions WHERE quotation_versions.id = quotation_items.quotation_version_id));

CREATE POLICY "Users can manage items of versions they can edit"
  ON quotation_items FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM quotation_versions WHERE quotation_versions.id = quotation_items.quotation_version_id))
  WITH CHECK (EXISTS (SELECT 1 FROM quotation_versions WHERE quotation_versions.id = quotation_items.quotation_version_id));
