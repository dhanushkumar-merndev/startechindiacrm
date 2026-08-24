-- =============================================================================
-- Migration: Projects
-- Per AGENTS.md §28-29, §50-53
-- =============================================================================

-- Project Status enum (§28)
CREATE TYPE project_status AS ENUM (
  'ONBOARDING',
  'PLANNING',
  'IN_PROGRESS',
  'BLOCKED',
  'IN_REVIEW',
  'QA_UAT',
  'READY_FOR_DELIVERY',
  'DELIVERED',
  'SUPPORT',
  'CLOSED'
);

-- Task Status enum (§29)
CREATE TYPE task_status AS ENUM (
  'TODO',
  'IN_PROGRESS',
  'BLOCKED',
  'REVIEW',
  'DONE',
  'CANCELLED'
);

CREATE SEQUENCE project_display_id_seq START 1000;

-- Projects (§50)
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_id TEXT UNIQUE DEFAULT 'STI-PRJ-' || nextval('project_display_id_seq')::text,
  
  opportunity_id UUID UNIQUE REFERENCES opportunities(id) ON DELETE RESTRICT,
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE RESTRICT,
  service_id UUID REFERENCES services(id),
  
  name TEXT NOT NULL,
  description TEXT,
  
  manager_id UUID REFERENCES profiles(id),
  status project_status NOT NULL DEFAULT 'ONBOARDING',
  
  start_date DATE,
  target_end_date DATE,
  actual_end_date DATE,
  
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Project Members (§51)
CREATE TABLE project_members (
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'MEMBER', -- 'MANAGER', 'LEAD', 'DEVELOPER', 'DESIGNER', etc.
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, user_id)
);

-- Project Milestones (§52)
CREATE TABLE project_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  target_date DATE NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Project Tasks (§53)
CREATE TABLE project_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES project_milestones(id) ON DELETE SET NULL,
  
  title TEXT NOT NULL,
  description TEXT,
  status task_status NOT NULL DEFAULT 'TODO',
  priority TEXT DEFAULT 'MEDIUM', -- 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
  
  assigned_to UUID REFERENCES profiles(id),
  due_date DATE,
  
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER project_tasks_updated_at
  BEFORE UPDATE ON project_tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Task Comments
CREATE TABLE task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES project_tasks(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- External Vendors (§55)
CREATE TABLE vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  contact_info TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE project_external_costs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  vendor_id UUID REFERENCES vendors(id) ON DELETE RESTRICT,
  description TEXT NOT NULL,
  amount NUMERIC(15, 2) NOT NULL,
  cost_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view projects they manage or are members of, or if they have view_all"
  ON projects FOR SELECT TO authenticated
  USING (
    has_permission('projects:view_all') OR 
    manager_id = get_current_profile_id() OR
    EXISTS (SELECT 1 FROM project_members WHERE project_members.project_id = projects.id AND project_members.user_id = get_current_profile_id())
  );

-- Assuming standard create/edit permissions based on roles for brevity
CREATE POLICY "Users with create permission can insert projects"
  ON projects FOR INSERT TO authenticated
  WITH CHECK (has_permission('projects:create'));

CREATE POLICY "Users with edit permission can update projects"
  ON projects FOR UPDATE TO authenticated
  USING (has_permission('projects:edit'))
  WITH CHECK (has_permission('projects:edit'));

-- Members, Milestones, Tasks follow parent project visibility
CREATE POLICY "Users can view members of projects they can view"
  ON project_members FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = project_members.project_id));

CREATE POLICY "Users can view milestones of projects they can view"
  ON project_milestones FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = project_milestones.project_id));

CREATE POLICY "Users can view tasks of projects they can view"
  ON project_tasks FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = project_tasks.project_id));

-- Users can update tasks assigned to them, or if they have edit permission
CREATE POLICY "Users can update tasks"
  ON project_tasks FOR UPDATE TO authenticated
  USING (
    assigned_to = get_current_profile_id() OR
    has_permission('projects:edit') OR
    EXISTS (SELECT 1 FROM projects WHERE projects.id = project_tasks.project_id AND projects.manager_id = get_current_profile_id())
  )
  WITH CHECK (
    assigned_to = get_current_profile_id() OR
    has_permission('projects:edit') OR
    EXISTS (SELECT 1 FROM projects WHERE projects.id = project_tasks.project_id AND projects.manager_id = get_current_profile_id())
  );

CREATE POLICY "Users can view comments on tasks they can view"
  ON task_comments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM project_tasks WHERE project_tasks.id = task_comments.task_id));
