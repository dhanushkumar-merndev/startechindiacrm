// Lead lifecycle status (§25)
export const LEAD_STATUS = {
  NEW: "NEW",
  CONTACT_ATTEMPTED: "CONTACT_ATTEMPTED",
  CONTACTED: "CONTACTED",
  QUALIFIED: "QUALIFIED",
  DISQUALIFIED: "DISQUALIFIED",
  CONVERTED: "CONVERTED",
  LOST: "LOST",
} as const;
export type LeadStatus = (typeof LEAD_STATUS)[keyof typeof LEAD_STATUS];

// SLA derived state (§40)
export const SLA_STATE = {
  OK: "OK",
  RISK: "RISK",
  BREACHED: "BREACHED",
} as const;
export type SlaState = (typeof SLA_STATE)[keyof typeof SLA_STATE];

// Opportunity stages (§26)
export const OPPORTUNITY_STAGE = {
  REQUIREMENT: "REQUIREMENT",
  MEETING_SCHEDULED: "MEETING_SCHEDULED",
  DEMO: "DEMO",
  ESTIMATE_PREPARATION: "ESTIMATE_PREPARATION",
  QUOTATION_SENT: "QUOTATION_SENT",
  NEGOTIATION: "NEGOTIATION",
  WON: "WON",
  LOST: "LOST",
} as const;
export type OpportunityStage =
  (typeof OPPORTUNITY_STAGE)[keyof typeof OPPORTUNITY_STAGE];

// Follow-up status (§27)
export const FOLLOW_UP_STATUS = {
  SCHEDULED: "SCHEDULED",
  DUE: "DUE",
  COMPLETED: "COMPLETED",
  RESCHEDULED: "RESCHEDULED",
  MISSED: "MISSED",
  CANCELLED: "CANCELLED",
} as const;
export type FollowUpStatus =
  (typeof FOLLOW_UP_STATUS)[keyof typeof FOLLOW_UP_STATUS];

// Follow-up types (§45)
export const FOLLOW_UP_TYPE = {
  CALL: "CALL",
  EMAIL: "EMAIL",
  WHATSAPP: "WHATSAPP",
  MEETING: "MEETING",
  DEMO: "DEMO",
  DOCUMENT: "DOCUMENT",
  PAYMENT: "PAYMENT",
  OTHER: "OTHER",
} as const;
export type FollowUpType =
  (typeof FOLLOW_UP_TYPE)[keyof typeof FOLLOW_UP_TYPE];

// Project status (§28)
export const PROJECT_STATUS = {
  ONBOARDING: "ONBOARDING",
  PLANNING: "PLANNING",
  IN_PROGRESS: "IN_PROGRESS",
  BLOCKED: "BLOCKED",
  IN_REVIEW: "IN_REVIEW",
  QA_UAT: "QA_UAT",
  READY_FOR_DELIVERY: "READY_FOR_DELIVERY",
  DELIVERED: "DELIVERED",
  SUPPORT: "SUPPORT",
  CLOSED: "CLOSED",
} as const;
export type ProjectStatus =
  (typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS];

// Task status (§29)
export const TASK_STATUS = {
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  BLOCKED: "BLOCKED",
  REVIEW: "REVIEW",
  DONE: "DONE",
  CANCELLED: "CANCELLED",
} as const;
export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

// Invoice status (§30)
export const INVOICE_STATUS = {
  DRAFT: "DRAFT",
  ISSUED: "ISSUED",
  PARTIALLY_PAID: "PARTIALLY_PAID",
  PAID: "PAID",
  OVERDUE: "OVERDUE",
  CANCELLED: "CANCELLED",
} as const;
export type InvoiceStatus =
  (typeof INVOICE_STATUS)[keyof typeof INVOICE_STATUS];

// Quotation status (§46)
export const QUOTATION_STATUS = {
  DRAFT: "DRAFT",
  INTERNAL_REVIEW: "INTERNAL_REVIEW",
  SENT: "SENT",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  EXPIRED: "EXPIRED",
  REVISED: "REVISED",
} as const;
export type QuotationStatus =
  (typeof QUOTATION_STATUS)[keyof typeof QUOTATION_STATUS];

// Canonical lead sources (§23)
export const LEAD_SOURCE = {
  WEBSITE: "WEBSITE",
  META_FACEBOOK: "META_FACEBOOK",
  META_INSTAGRAM: "META_INSTAGRAM",
  REFERRAL: "REFERRAL",
  PHONE: "PHONE",
  WHATSAPP: "WHATSAPP",
  WALK_IN: "WALK_IN",
  MANUAL: "MANUAL",
  OTHER: "OTHER",
} as const;
export type LeadSource = (typeof LEAD_SOURCE)[keyof typeof LEAD_SOURCE];

// Account types (§9)
export const ACCOUNT_TYPE = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
  STAFF: "STAFF",
} as const;
export type AccountType = (typeof ACCOUNT_TYPE)[keyof typeof ACCOUNT_TYPE];

// Operational roles (§9)
export const ROLE_CODE = {
  SALES_MANAGER: "SALES_MANAGER",
  SALES_EXECUTIVE: "SALES_EXECUTIVE",
  PROJECT_MANAGER: "PROJECT_MANAGER",
  DELIVERY: "DELIVERY",
  ACCOUNTS: "ACCOUNTS",
} as const;
export type RoleCode = (typeof ROLE_CODE)[keyof typeof ROLE_CODE];

// Integration event processing status (§37)
export const INTEGRATION_EVENT_STATUS = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  SUCCEEDED: "SUCCEEDED",
  FAILED: "FAILED",
  RETRYING: "RETRYING",
  DEAD: "DEAD",
} as const;
export type IntegrationEventStatus =
  (typeof INTEGRATION_EVENT_STATUS)[keyof typeof INTEGRATION_EVENT_STATUS];

// Email job status (§60)
export const EMAIL_JOB_STATUS = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  SENT: "SENT",
  FAILED: "FAILED",
  RETRYING: "RETRYING",
  DEAD: "DEAD",
} as const;
export type EmailJobStatus =
  (typeof EMAIL_JOB_STATUS)[keyof typeof EMAIL_JOB_STATUS];
