-- =============================================================================
-- Migration: Accounts (Invoices & Payments)
-- Per AGENTS.md §30, §56, §57
-- =============================================================================

-- Invoice Status enum (§30)
CREATE TYPE invoice_status AS ENUM (
  'DRAFT',
  'ISSUED',
  'PARTIALLY_PAID',
  'PAID',
  'OVERDUE',
  'CANCELLED'
);

-- Payment Method enum (§57)
CREATE TYPE payment_method AS ENUM (
  'BANK_TRANSFER',
  'UPI',
  'CREDIT_CARD',
  'CASH',
  'CHEQUE',
  'OTHER'
);

CREATE SEQUENCE invoice_number_seq START 1000;
CREATE SEQUENCE receipt_number_seq START 1000;

-- Invoices (§56)
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT UNIQUE DEFAULT 'STI-INV-' || nextval('invoice_number_seq')::text,
  
  -- Can be linked to a project, or just an opportunity/contact
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE SET NULL,
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE RESTRICT,
  
  status invoice_status NOT NULL DEFAULT 'DRAFT',
  
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  
  subtotal NUMERIC(15, 2) NOT NULL DEFAULT 0,
  discount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  tax NUMERIC(15, 2) NOT NULL DEFAULT 0,
  total NUMERIC(15, 2) NOT NULL DEFAULT 0,
  
  amount_paid NUMERIC(15, 2) NOT NULL DEFAULT 0,
  -- balance_due is calculated: total - amount_paid
  
  notes TEXT,
  terms TEXT,
  
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Invoice Items
CREATE TABLE invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  
  description TEXT NOT NULL,
  quantity NUMERIC(10, 2) NOT NULL DEFAULT 1,
  rate NUMERIC(15, 2) NOT NULL,
  tax NUMERIC(15, 2) DEFAULT 0,
  total NUMERIC(15, 2) NOT NULL,
  
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Payments (§57)
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number TEXT UNIQUE DEFAULT 'STI-REC-' || nextval('receipt_number_seq')::text,
  
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE RESTRICT,
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE RESTRICT,
  
  amount NUMERIC(15, 2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_method payment_method NOT NULL,
  reference_number TEXT, -- Transaction ID, Cheque number, etc.
  
  notes TEXT,
  
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update invoice status and amount_paid automatically when a payment is made
CREATE OR REPLACE FUNCTION update_invoice_payment_status()
RETURNS TRIGGER AS $$
DECLARE
  v_total NUMERIC;
  v_paid NUMERIC;
BEGIN
  -- Calculate new total paid for the invoice
  SELECT COALESCE(SUM(amount), 0) INTO v_paid
  FROM payments
  WHERE invoice_id = NEW.invoice_id;
  
  -- Get invoice total
  SELECT total INTO v_total
  FROM invoices
  WHERE id = NEW.invoice_id;
  
  -- Update invoice
  UPDATE invoices
  SET amount_paid = v_paid,
      status = CASE
                 WHEN v_paid >= v_total THEN 'PAID'::invoice_status
                 WHEN v_paid > 0 THEN 'PARTIALLY_PAID'::invoice_status
                 ELSE status
               END
  WHERE id = NEW.invoice_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_update_invoice_payment_status
  AFTER INSERT OR UPDATE OR DELETE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_invoice_payment_status();

-- RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Assuming standard Accounts permissions
CREATE POLICY "Users can view invoices if they have accounts:view or projects:view (if linked)"
  ON invoices FOR SELECT TO authenticated
  USING (
    has_permission('accounts:view') OR 
    has_permission('accounts:view_all') OR
    (has_permission('projects:view') AND project_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM projects WHERE projects.id = invoices.project_id AND (
        projects.manager_id = get_current_profile_id() OR
        EXISTS (SELECT 1 FROM project_members WHERE project_members.project_id = projects.id AND project_members.user_id = get_current_profile_id())
      )
    ))
  );

CREATE POLICY "Accounts staff can insert invoices"
  ON invoices FOR INSERT TO authenticated
  WITH CHECK (has_permission('accounts:create'));

CREATE POLICY "Accounts staff can update invoices"
  ON invoices FOR UPDATE TO authenticated
  USING (has_permission('accounts:edit'))
  WITH CHECK (has_permission('accounts:edit'));

-- Items follow invoice
CREATE POLICY "Users can view invoice items if they can view the invoice"
  ON invoice_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM invoices WHERE invoices.id = invoice_items.invoice_id));

CREATE POLICY "Accounts staff can manage invoice items"
  ON invoice_items FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM invoices WHERE invoices.id = invoice_items.invoice_id))
  WITH CHECK (EXISTS (SELECT 1 FROM invoices WHERE invoices.id = invoice_items.invoice_id));

-- Payments follow invoice visibility
CREATE POLICY "Users can view payments if they can view the invoice"
  ON payments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM invoices WHERE invoices.id = payments.invoice_id));

CREATE POLICY "Accounts staff can manage payments"
  ON payments FOR ALL TO authenticated
  USING (has_permission('accounts:create'))
  WITH CHECK (has_permission('accounts:create'));
