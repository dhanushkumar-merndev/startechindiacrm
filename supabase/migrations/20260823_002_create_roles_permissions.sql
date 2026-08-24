-- =============================================================================
-- Migration: Create roles and permissions tables
-- Per AGENTS.md §18, §62
-- =============================================================================

-- Role code enum (§9)
CREATE TYPE role_code AS ENUM (
  'SALES_MANAGER',
  'SALES_EXECUTIVE',
  'PROJECT_MANAGER',
  'DELIVERY',
  'ACCOUNTS'
);

-- Roles table
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code role_code NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Permissions table
CREATE TABLE permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  module TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Role-Permission junction table
CREATE TABLE role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  UNIQUE(role_id, permission_id)
);

-- User-Role assignment table (§11, §12)
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES profiles(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role_id)
);

-- Indexes
CREATE INDEX idx_role_permissions_role_id ON role_permissions(role_id);
CREATE INDEX idx_role_permissions_permission_id ON role_permissions(permission_id);
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role_id ON user_roles(role_id);

-- Enable RLS
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Seed default roles
-- ============================================================================
INSERT INTO roles (code, name, description) VALUES
  ('SALES_MANAGER', 'Sales Manager', 'Manages sales team, leads, pipeline, and quotations'),
  ('SALES_EXECUTIVE', 'Sales Executive', 'Handles assigned leads, follow-ups, and opportunities'),
  ('PROJECT_MANAGER', 'Project Manager', 'Manages projects, milestones, tasks, and delivery'),
  ('DELIVERY', 'Delivery', 'Developers, designers, and execution staff'),
  ('ACCOUNTS', 'Accounts', 'Manages invoices, payments, and financial records');

-- ============================================================================
-- Seed permissions (grouped by module)
-- ============================================================================

-- Dashboard
INSERT INTO permissions (code, name, module) VALUES
  ('dashboard:view', 'View Dashboard', 'dashboard'),
  ('dashboard:owner', 'Owner Dashboard', 'dashboard');

-- Leads
INSERT INTO permissions (code, name, module) VALUES
  ('leads:view', 'View Leads', 'leads'),
  ('leads:view_all', 'View All Leads', 'leads'),
  ('leads:view_team', 'View Team Leads', 'leads'),
  ('leads:create', 'Create Leads', 'leads'),
  ('leads:edit', 'Edit Leads', 'leads'),
  ('leads:assign', 'Assign Leads', 'leads'),
  ('leads:delete', 'Delete Leads', 'leads');

-- Follow-ups
INSERT INTO permissions (code, name, module) VALUES
  ('follow_ups:view', 'View Follow-Ups', 'follow_ups'),
  ('follow_ups:create', 'Create Follow-Ups', 'follow_ups'),
  ('follow_ups:edit', 'Edit Follow-Ups', 'follow_ups');

-- Meetings
INSERT INTO permissions (code, name, module) VALUES
  ('meetings:view', 'View Meetings', 'meetings'),
  ('meetings:create', 'Create Meetings', 'meetings'),
  ('meetings:edit', 'Edit Meetings', 'meetings');

-- Opportunities
INSERT INTO permissions (code, name, module) VALUES
  ('opportunities:view', 'View Opportunities', 'opportunities'),
  ('opportunities:view_all', 'View All Opportunities', 'opportunities'),
  ('opportunities:create', 'Create Opportunities', 'opportunities'),
  ('opportunities:edit', 'Edit Opportunities', 'opportunities'),
  ('opportunities:won_lost', 'Mark Won/Lost', 'opportunities');

-- Quotations
INSERT INTO permissions (code, name, module) VALUES
  ('quotations:view', 'View Quotations', 'quotations'),
  ('quotations:create', 'Create Quotations', 'quotations'),
  ('quotations:edit', 'Edit Quotations', 'quotations'),
  ('quotations:approve', 'Approve Quotations', 'quotations');

-- Clients
INSERT INTO permissions (code, name, module) VALUES
  ('clients:view', 'View Clients', 'clients'),
  ('clients:create', 'Create Clients', 'clients'),
  ('clients:edit', 'Edit Clients', 'clients');

-- Projects
INSERT INTO permissions (code, name, module) VALUES
  ('projects:view', 'View Projects', 'projects'),
  ('projects:view_all', 'View All Projects', 'projects'),
  ('projects:create', 'Create Projects', 'projects'),
  ('projects:edit', 'Edit Projects', 'projects'),
  ('projects:manage_members', 'Manage Project Members', 'projects');

-- Tasks
INSERT INTO permissions (code, name, module) VALUES
  ('tasks:view', 'View Tasks', 'tasks'),
  ('tasks:create', 'Create Tasks', 'tasks'),
  ('tasks:edit', 'Edit Tasks', 'tasks'),
  ('tasks:assign', 'Assign Tasks', 'tasks');

-- Invoices
INSERT INTO permissions (code, name, module) VALUES
  ('invoices:view', 'View Invoices', 'invoices'),
  ('invoices:create', 'Create Invoices', 'invoices'),
  ('invoices:edit', 'Edit Invoices', 'invoices');

-- Payments
INSERT INTO permissions (code, name, module) VALUES
  ('payments:view', 'View Payments', 'payments'),
  ('payments:create', 'Record Payments', 'payments');

-- Reports
INSERT INTO permissions (code, name, module) VALUES
  ('reports:view', 'View Reports', 'reports'),
  ('reports:sales', 'Sales Reports', 'reports'),
  ('reports:projects', 'Project Reports', 'reports'),
  ('reports:finance', 'Finance Reports', 'reports'),
  ('reports:marketing', 'Marketing Reports', 'reports');

-- Administration
INSERT INTO permissions (code, name, module) VALUES
  ('admin:users', 'Manage Users', 'admin'),
  ('admin:teams', 'Manage Teams', 'admin'),
  ('admin:roles', 'Manage Roles', 'admin'),
  ('admin:services', 'Manage Services', 'admin'),
  ('admin:integrations', 'Manage Integrations', 'admin'),
  ('admin:audit_logs', 'View Audit Logs', 'admin'),
  ('admin:settings', 'Manage Settings', 'admin');

-- ============================================================================
-- Assign permissions to roles (§13–17)
-- ============================================================================

-- Sales Manager permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'SALES_MANAGER' AND p.code IN (
  'dashboard:view',
  'leads:view', 'leads:view_all', 'leads:view_team', 'leads:create', 'leads:edit', 'leads:assign',
  'follow_ups:view', 'follow_ups:create', 'follow_ups:edit',
  'meetings:view', 'meetings:create', 'meetings:edit',
  'opportunities:view', 'opportunities:view_all', 'opportunities:create', 'opportunities:edit', 'opportunities:won_lost',
  'quotations:view', 'quotations:create', 'quotations:edit', 'quotations:approve',
  'clients:view', 'clients:create', 'clients:edit',
  'reports:view', 'reports:sales', 'reports:marketing'
);

-- Sales Executive permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'SALES_EXECUTIVE' AND p.code IN (
  'dashboard:view',
  'leads:view', 'leads:create', 'leads:edit',
  'follow_ups:view', 'follow_ups:create', 'follow_ups:edit',
  'meetings:view', 'meetings:create', 'meetings:edit',
  'opportunities:view', 'opportunities:create', 'opportunities:edit',
  'quotations:view', 'quotations:create', 'quotations:edit',
  'clients:view'
);

-- Project Manager permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'PROJECT_MANAGER' AND p.code IN (
  'dashboard:view',
  'projects:view', 'projects:view_all', 'projects:create', 'projects:edit', 'projects:manage_members',
  'tasks:view', 'tasks:create', 'tasks:edit', 'tasks:assign',
  'clients:view',
  'reports:view', 'reports:projects'
);

-- Delivery permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'DELIVERY' AND p.code IN (
  'dashboard:view',
  'projects:view',
  'tasks:view', 'tasks:edit'
);

-- Accounts permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'ACCOUNTS' AND p.code IN (
  'dashboard:view',
  'invoices:view', 'invoices:create', 'invoices:edit',
  'payments:view', 'payments:create',
  'clients:view',
  'reports:view', 'reports:finance'
);
