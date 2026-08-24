/**
 * Database types placeholder.
 * In production, generate these from Supabase using:
 *   pnpm supabase gen types typescript --project-id <id> > src/types/database.ts
 *
 * For now, we manually define the core table types used in the application.
 * Each table type follows the schema defined in AGENTS.md §62.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// Re-export all entity types from their respective modules
export type { Profile, Role, Permission, UserRole, RolePermission, Team, TeamMember } from "./auth";
