-- =============================================================================
-- Migration: Attachments and Files
-- Per AGENTS.md §67
-- =============================================================================

CREATE TABLE attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Polymorphic relations (can belong to almost anything)
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  task_id UUID REFERENCES project_tasks(id) ON DELETE CASCADE,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  
  file_name TEXT NOT NULL,
  file_size INT NOT NULL,
  file_type TEXT NOT NULL,
  
  storage_path TEXT NOT NULL, -- Path in Supabase Storage bucket
  
  uploaded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT has_target CHECK (
    project_id IS NOT NULL OR 
    task_id IS NOT NULL OR 
    opportunity_id IS NOT NULL OR 
    lead_id IS NOT NULL
  )
);

ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view attachments if they can view the parent entity"
  ON attachments FOR SELECT TO authenticated
  USING (
    (project_id IS NOT NULL AND EXISTS (SELECT 1 FROM projects WHERE projects.id = attachments.project_id)) OR
    (task_id IS NOT NULL AND EXISTS (SELECT 1 FROM project_tasks WHERE project_tasks.id = attachments.task_id)) OR
    (opportunity_id IS NOT NULL AND EXISTS (SELECT 1 FROM opportunities WHERE opportunities.id = attachments.opportunity_id)) OR
    (lead_id IS NOT NULL AND EXISTS (SELECT 1 FROM leads WHERE leads.id = attachments.lead_id))
  );

CREATE POLICY "Users can upload attachments"
  ON attachments FOR INSERT TO authenticated
  WITH CHECK (
    uploaded_by = get_current_profile_id()
  );
  
-- Note: Supabase Storage bucket "attachments" will be created and configured with RLS
-- separately in a bucket management script, as migrations don't directly handle storage RLS well
