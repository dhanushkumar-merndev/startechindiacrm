/**
 * Permission code constants.
 *
 * Organized by module. These match the database `permissions` table.
 * Frontend hiding uses these for UX; actual authorization is server-side (§18).
 */

export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: "dashboard:view",
  DASHBOARD_OWNER: "dashboard:owner",

  // Leads
  LEADS_VIEW: "leads:view",
  LEADS_VIEW_ALL: "leads:view_all",
  LEADS_VIEW_TEAM: "leads:view_team",
  LEADS_CREATE: "leads:create",
  LEADS_EDIT: "leads:edit",
  LEADS_ASSIGN: "leads:assign",
  LEADS_DELETE: "leads:delete",

  // Follow-ups
  FOLLOW_UPS_VIEW: "follow_ups:view",
  FOLLOW_UPS_CREATE: "follow_ups:create",
  FOLLOW_UPS_EDIT: "follow_ups:edit",

  // Meetings
  MEETINGS_VIEW: "meetings:view",
  MEETINGS_CREATE: "meetings:create",
  MEETINGS_EDIT: "meetings:edit",

  // Opportunities
  OPPORTUNITIES_VIEW: "opportunities:view",
  OPPORTUNITIES_VIEW_ALL: "opportunities:view_all",
  OPPORTUNITIES_CREATE: "opportunities:create",
  OPPORTUNITIES_EDIT: "opportunities:edit",
  OPPORTUNITIES_WON_LOST: "opportunities:won_lost",

  // Quotations
  QUOTATIONS_VIEW: "quotations:view",
  QUOTATIONS_CREATE: "quotations:create",
  QUOTATIONS_EDIT: "quotations:edit",
  QUOTATIONS_APPROVE: "quotations:approve",

  // Clients
  CLIENTS_VIEW: "clients:view",
  CLIENTS_CREATE: "clients:create",
  CLIENTS_EDIT: "clients:edit",

  // Projects
  PROJECTS_VIEW: "projects:view",
  PROJECTS_VIEW_ALL: "projects:view_all",
  PROJECTS_CREATE: "projects:create",
  PROJECTS_EDIT: "projects:edit",
  PROJECTS_MANAGE_MEMBERS: "projects:manage_members",

  // Tasks
  TASKS_VIEW: "tasks:view",
  TASKS_CREATE: "tasks:create",
  TASKS_EDIT: "tasks:edit",
  TASKS_ASSIGN: "tasks:assign",

  // Invoices
  INVOICES_VIEW: "invoices:view",
  INVOICES_CREATE: "invoices:create",
  INVOICES_EDIT: "invoices:edit",

  // Payments
  PAYMENTS_VIEW: "payments:view",
  PAYMENTS_CREATE: "payments:create",

  // Reports
  REPORTS_VIEW: "reports:view",
  REPORTS_SALES: "reports:sales",
  REPORTS_PROJECTS: "reports:projects",
  REPORTS_FINANCE: "reports:finance",
  REPORTS_MARKETING: "reports:marketing",

  // Administration
  ADMIN_USERS: "admin:users",
  ADMIN_TEAMS: "admin:teams",
  ADMIN_ROLES: "admin:roles",
  ADMIN_SERVICES: "admin:services",
  ADMIN_INTEGRATIONS: "admin:integrations",
  ADMIN_AUDIT_LOGS: "admin:audit_logs",
  ADMIN_SETTINGS: "admin:settings",
} as const;

export type PermissionCode =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
