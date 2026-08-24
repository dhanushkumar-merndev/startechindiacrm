import type {
  LeadSource,
  LeadStatus,
  SlaState,
  OpportunityStage,
  FollowUpStatus,
  FollowUpType,
} from "./enums";
import type { Profile } from "./auth";

/** CRM Service */
export interface Service {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  sort_order: number;
}

/** Contact (§41) */
export interface Contact {
  id: string;
  name: string;
  phone: string | null;
  phone_normalized: string | null;
  email: string | null;
  email_normalized: string | null;
  company: string | null;
  location: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

/** Lead (§24) */
export interface Lead {
  id: string;
  display_id: string;
  contact_id: string | null;
  source: LeadSource;
  status: LeadStatus;
  sla_state: SlaState;
  
  service_id: string | null;
  requirement_summary: string | null;
  budget_range: string | null;
  preferred_contact_method: string | null;
  
  // Marketing metadata
  source_detail: string | null;
  campaign_name: string | null;
  campaign_external_id: string | null;
  
  // Relations
  assigned_to: string | null;
  team_id: string | null;
  created_by: string | null;
  
  // Timestamps
  assigned_at: string | null;
  first_contacted_at: string | null;
  converted_at: string | null;
  lost_at: string | null;
  created_at: string;
  updated_at: string;
  
  // Joined data (optional, populated by views/queries)
  contact?: Contact;
  assigned_user?: Profile;
  service?: Service;
}

/** Lead Note */
export interface LeadNote {
  id: string;
  lead_id: string;
  author_id: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  
  author?: Profile;
}

/** Lead Activity Timeline */
export interface LeadActivity {
  id: string;
  lead_id: string;
  actor_id: string | null;
  activity_type: string;
  description: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
  
  actor?: Profile;
}

/** Opportunity (§42) */
export interface Opportunity {
  id: string;
  display_id: string;
  lead_id: string | null;
  contact_id: string;
  service_id: string | null;
  
  title: string;
  owner_id: string | null;
  stage: OpportunityStage;
  estimated_value: number | null;
  probability: number | null;
  expected_close_date: string | null;
  budget: number | null;
  
  lost_reason: string | null;
  won_at: string | null;
  lost_at: string | null;
  
  created_by: string | null;
  created_at: string;
  updated_at: string;
  
  // Joined data
  contact?: Contact;
  owner?: Profile;
  service?: Service;
}

/** Opportunity Requirement (§43) */
export interface Requirement {
  id: string;
  opportunity_id: string;
  title: string;
  description: string | null;
  business_goals: string | null;
  features: string | null;
  references_urls: string | null;
  budget_range: string | null;
  expected_deadline: string | null;
  decision_maker: string | null;
  priority: string | null;
  notes: string | null;
  created_at: string;
}

/** Follow-Up (§45) */
export interface FollowUp {
  id: string;
  lead_id: string | null;
  opportunity_id: string | null;
  contact_id: string;
  
  type: FollowUpType;
  status: FollowUpStatus;
  due_date: string;
  notes: string | null;
  outcome: string | null;
  
  assigned_to: string | null;
  created_by: string | null;
  completed_at: string | null;
  
  created_at: string;
  updated_at: string;
  
  // Joined
  assigned_user?: Profile;
  contact?: Contact;
}

/** Meeting (§44) */
export interface Meeting {
  id: string;
  lead_id: string | null;
  opportunity_id: string | null;
  contact_id: string;
  
  title: string;
  meeting_type: string;
  start_time: string;
  end_time: string;
  participants: any;
  location: string | null;
  agenda: string | null;
  notes: string | null;
  outcome: string | null;
  next_action: string | null;
  
  organizer_id: string | null;
  
  created_at: string;
  updated_at: string;
  
  organizer?: Profile;
}
