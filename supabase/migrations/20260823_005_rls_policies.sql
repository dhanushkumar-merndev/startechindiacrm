-- =============================================================================
-- Migration: RLS Policies for foundation tables
-- Per AGENTS.md §19
--
-- Authorization enforcement:
--   1. Authenticated Supabase session
--   2. RLS policies
--   3. Server-side permission checks for mutations
-- =============================================================================

-- ============================================================================
-- Profiles policies
-- ============================================================================

-- All authenticated users can read their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth_user_id = auth.uid());

-- Owner/Admin can view all profiles
CREATE POLICY "Admin can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (is_admin());

-- Users can update their own profile (limited fields)
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());

-- Only Owner can insert profiles (creating users)
CREATE POLICY "Owner can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (is_owner());

-- ============================================================================
-- Roles policies (read-only for most users)
-- ============================================================================

CREATE POLICY "Authenticated can read roles"
  ON roles FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Owner can manage roles"
  ON roles FOR ALL
  TO authenticated
  USING (is_owner())
  WITH CHECK (is_owner());

-- ============================================================================
-- Permissions policies (read-only)
-- ============================================================================

CREATE POLICY "Authenticated can read permissions"
  ON permissions FOR SELECT
  TO authenticated
  USING (TRUE);

-- ============================================================================
-- Role-Permission policies (read-only)
-- ============================================================================

CREATE POLICY "Authenticated can read role_permissions"
  ON role_permissions FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Owner can manage role_permissions"
  ON role_permissions FOR ALL
  TO authenticated
  USING (is_owner())
  WITH CHECK (is_owner());

-- ============================================================================
-- User-Role policies
-- ============================================================================

-- Users can see their own roles
CREATE POLICY "Users can view own roles"
  ON user_roles FOR SELECT
  TO authenticated
  USING (
    user_id = get_current_profile_id()
    OR is_admin()
  );

-- Only Owner can assign/remove roles (§10)
CREATE POLICY "Owner can manage user_roles"
  ON user_roles FOR ALL
  TO authenticated
  USING (is_owner())
  WITH CHECK (is_owner());

-- ============================================================================
-- Teams policies
-- ============================================================================

CREATE POLICY "Authenticated can read teams"
  ON teams FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Admin can manage teams"
  ON teams FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- Team Members policies
-- ============================================================================

CREATE POLICY "Authenticated can read team_members"
  ON team_members FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Admin can manage team_members"
  ON team_members FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());
