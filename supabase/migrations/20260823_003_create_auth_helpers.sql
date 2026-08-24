-- =============================================================================
-- Migration: Create auth helper functions
-- Per AGENTS.md §19 — reusable SQL helpers for RLS
-- =============================================================================

-- Get current user's profile ID
CREATE OR REPLACE FUNCTION get_current_profile_id()
RETURNS UUID
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM profiles WHERE auth_user_id = auth.uid();
$$ LANGUAGE sql;

-- Check if current user is Owner (§10)
CREATE OR REPLACE FUNCTION is_owner()
RETURNS BOOLEAN
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE auth_user_id = auth.uid()
    AND account_type = 'OWNER'
    AND is_active = TRUE
  );
$$ LANGUAGE sql;

-- Check if current user is Admin (§11)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE auth_user_id = auth.uid()
    AND account_type IN ('OWNER', 'ADMIN')
    AND is_active = TRUE
  );
$$ LANGUAGE sql;

-- Check if current user has a specific role (§18)
CREATE OR REPLACE FUNCTION has_role(p_role_code TEXT)
RETURNS BOOLEAN
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  -- Owner has all roles implicitly
  SELECT CASE
    WHEN is_owner() THEN TRUE
    ELSE EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON r.id = ur.role_id
      JOIN profiles p ON p.id = ur.user_id
      WHERE p.auth_user_id = auth.uid()
      AND p.is_active = TRUE
      AND r.code::text = p_role_code
      AND r.is_active = TRUE
    )
  END;
$$ LANGUAGE sql;

-- Check if current user has a specific permission (§18)
CREATE OR REPLACE FUNCTION has_permission(p_permission_code TEXT)
RETURNS BOOLEAN
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  -- Owner has all permissions implicitly
  SELECT CASE
    WHEN is_owner() THEN TRUE
    ELSE EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN role_permissions rp ON rp.role_id = ur.role_id
      JOIN permissions perm ON perm.id = rp.permission_id
      JOIN profiles p ON p.id = ur.user_id
      WHERE p.auth_user_id = auth.uid()
      AND p.is_active = TRUE
      AND perm.code = p_permission_code
    )
  END;
$$ LANGUAGE sql;
