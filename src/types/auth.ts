import type { AccountType, RoleCode } from "./enums";

/** Profile from the profiles table (§18) */
export interface Profile {
  id: string;
  auth_user_id: string;
  account_type: AccountType;
  full_name: string;
  email: string;
  phone: string | null;
  department: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/** Role definition */
export interface Role {
  id: string;
  code: RoleCode;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

/** Permission definition */
export interface Permission {
  id: string;
  code: string;
  name: string;
  module: string;
  description: string | null;
  created_at: string;
}

/** User-Role assignment */
export interface UserRole {
  id: string;
  user_id: string;
  role_id: string;
  assigned_by: string | null;
  assigned_at: string;
}

/** Role-Permission mapping */
export interface RolePermission {
  id: string;
  role_id: string;
  permission_id: string;
}

/** Team */
export interface Team {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/** Team Member */
export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  is_lead: boolean;
  joined_at: string;
  removed_at: string | null;
}

/**
 * Session user with resolved permissions.
 * Used throughout the application after auth check.
 */
export interface SessionUser {
  id: string;
  profile: Profile;
  roles: RoleCode[];
  permissions: string[];
  isOwner: boolean;
  isAdmin: boolean;
}
