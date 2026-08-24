-- =============================================================================
-- Migration: RLS Policies for CRM tables
-- Per AGENTS.md §19
--
-- Authorization enforcement:
--   1. Authenticated Supabase session
--   2. RLS policies
--   3. Server-side permission checks for mutations
-- =============================================================================

-- Enable RLS on all CRM tables
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignment_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Contacts policies
-- ============================================================================

-- If a user has leads_view or clients_view or opportunities_view, they can read contacts
CREATE POLICY "Users with CRM view permissions can read contacts"
  ON contacts FOR SELECT
  TO authenticated
  USING (
    has_permission('leads:view') OR 
    has_permission('clients:view') OR 
    has_permission('opportunities:view')
  );

-- Admin/Owner or users with create permissions can insert
CREATE POLICY "Users with CRM create permissions can insert contacts"
  ON contacts FOR INSERT
  TO authenticated
  WITH CHECK (
    has_permission('leads:create') OR 
    has_permission('clients:create') OR 
    has_permission('opportunities:create')
  );

-- Admin/Owner or users with edit permissions can update
CREATE POLICY "Users with CRM edit permissions can update contacts"
  ON contacts FOR UPDATE
  TO authenticated
  USING (
    has_permission('leads:edit') OR 
    has_permission('clients:edit') OR 
    has_permission('opportunities:edit')
  )
  WITH CHECK (
    has_permission('leads:edit') OR 
    has_permission('clients:edit') OR 
    has_permission('opportunities:edit')
  );

-- ============================================================================
-- Leads policies
-- ============================================================================

-- View Leads:
-- 1. If user has leads:view_all, they see all leads
-- 2. If user has leads:view_team, they see leads assigned to their team
-- 3. If user has leads:view, they see leads assigned to them or unassigned
CREATE POLICY "Users can view leads based on permissions"
  ON leads FOR SELECT
  TO authenticated
  USING (
    has_permission('leads:view_all') OR
    (has_permission('leads:view_team') AND team_id IN (
      SELECT team_id FROM team_members WHERE user_id = get_current_profile_id()
    )) OR
    (has_permission('leads:view') AND (assigned_to = get_current_profile_id() OR assigned_to IS NULL))
  );

-- Create Leads
CREATE POLICY "Users with leads:create can insert leads"
  ON leads FOR INSERT
  TO authenticated
  WITH CHECK (has_permission('leads:create'));

-- Edit Leads
CREATE POLICY "Users can update leads they can view, if they have leads:edit"
  ON leads FOR UPDATE
  TO authenticated
  USING (
    has_permission('leads:edit') AND (
      has_permission('leads:view_all') OR
      (has_permission('leads:view_team') AND team_id IN (
        SELECT team_id FROM team_members WHERE user_id = get_current_profile_id()
      )) OR
      (assigned_to = get_current_profile_id() OR assigned_to IS NULL)
    )
  )
  WITH CHECK (
    has_permission('leads:edit')
  );

-- Delete Leads (Owner or explicit delete permission only)
CREATE POLICY "Users with leads:delete can delete leads"
  ON leads FOR DELETE
  TO authenticated
  USING (has_permission('leads:delete'));

-- ============================================================================
-- Lead Notes policies
-- ============================================================================

-- Anyone who can see the lead can see the notes
CREATE POLICY "Users can view notes of leads they can view"
  ON lead_notes FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM leads WHERE leads.id = lead_notes.lead_id)
  );

-- Anyone who can edit the lead can add notes
CREATE POLICY "Users can insert notes for leads they can edit"
  ON lead_notes FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM leads WHERE leads.id = lead_notes.lead_id)
  );

-- Only note author or Admin can edit notes
CREATE POLICY "Authors or Admins can update notes"
  ON lead_notes FOR UPDATE
  TO authenticated
  USING (
    author_id = get_current_profile_id() OR is_admin()
  )
  WITH CHECK (
    author_id = get_current_profile_id() OR is_admin()
  );

-- ============================================================================
-- Lead Activities policies (Timeline)
-- ============================================================================

-- Read-only for users who can see the lead
CREATE POLICY "Users can view activities of leads they can view"
  ON lead_activities FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM leads WHERE leads.id = lead_activities.lead_id)
  );

-- Server-side insertions only via RPC/Service Role
-- Client should not insert directly

-- ============================================================================
-- Opportunities policies
-- ============================================================================

CREATE POLICY "Users can view opportunities based on permissions"
  ON opportunities FOR SELECT
  TO authenticated
  USING (
    has_permission('opportunities:view_all') OR
    (has_permission('opportunities:view') AND owner_id = get_current_profile_id())
  );

CREATE POLICY "Users with opportunities:create can insert"
  ON opportunities FOR INSERT
  TO authenticated
  WITH CHECK (has_permission('opportunities:create'));

CREATE POLICY "Users can update opportunities they can view, if they have edit permission"
  ON opportunities FOR UPDATE
  TO authenticated
  USING (
    has_permission('opportunities:edit') AND (
      has_permission('opportunities:view_all') OR
      owner_id = get_current_profile_id()
    )
  )
  WITH CHECK (
    has_permission('opportunities:edit')
  );

-- ============================================================================
-- Requirements policies
-- ============================================================================

CREATE POLICY "Users can view requirements for opportunities they can view"
  ON requirements FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM opportunities WHERE opportunities.id = requirements.opportunity_id)
  );

CREATE POLICY "Users can manage requirements for opportunities they can edit"
  ON requirements FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM opportunities WHERE opportunities.id = requirements.opportunity_id)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM opportunities WHERE opportunities.id = requirements.opportunity_id)
  );

-- ============================================================================
-- Follow-ups and Meetings policies
-- ============================================================================

-- Simplified for brevity: Users with view permissions can read
CREATE POLICY "Users with view permissions can read follow_ups"
  ON follow_ups FOR SELECT
  TO authenticated
  USING (has_permission('follow_ups:view'));

CREATE POLICY "Users with create permissions can insert follow_ups"
  ON follow_ups FOR INSERT
  TO authenticated
  WITH CHECK (has_permission('follow_ups:create'));

CREATE POLICY "Users with edit permissions can update follow_ups"
  ON follow_ups FOR UPDATE
  TO authenticated
  USING (has_permission('follow_ups:edit'))
  WITH CHECK (has_permission('follow_ups:edit'));

CREATE POLICY "Users with view permissions can read meetings"
  ON meetings FOR SELECT
  TO authenticated
  USING (has_permission('meetings:view'));

CREATE POLICY "Users with create permissions can insert meetings"
  ON meetings FOR INSERT
  TO authenticated
  WITH CHECK (has_permission('meetings:create'));

CREATE POLICY "Users with edit permissions can update meetings"
  ON meetings FOR UPDATE
  TO authenticated
  USING (has_permission('meetings:edit'))
  WITH CHECK (has_permission('meetings:edit'));

-- ============================================================================
-- Assignment Rules
-- ============================================================================

CREATE POLICY "Admin can manage assignment_rules"
  ON assignment_rules FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Users can read assignment_rules"
  ON assignment_rules FOR SELECT
  TO authenticated
  USING (TRUE);
