import { createClient } from "@/lib/supabase/server";
import type { SessionUser, Profile } from "@/types/auth";
import type { RoleCode } from "@/types/enums";
import { ACCOUNT_TYPE } from "@/types/enums";

/**
 * Get the current authenticated Supabase user.
 * Returns null if not authenticated.
 */
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

/**
 * Get the current user's profile from the profiles table.
 * Returns null if not found.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const user = await getUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("auth_user_id", user.id)
    .single();

  if (error || !data) return null;

  return data as Profile;
}

/**
 * Get the current session user with resolved roles and permissions.
 * This is the primary auth helper used throughout the application.
 *
 * Returns null if not authenticated or profile not found.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const user = await getUser();
  if (!user) return null;

  const supabase = await createClient();

  // Get profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("auth_user_id", user.id)
    .single();

  if (profileError || !profile) return null;

  const isOwner = profile.account_type === ACCOUNT_TYPE.OWNER;
  const isAdmin = profile.account_type === ACCOUNT_TYPE.ADMIN;

  // Get user's roles
  const { data: userRoles } = await supabase
    .from("user_roles")
    .select(`
      role_id,
      roles (code)
    `)
    .eq("user_id", profile.id);

  const roles: RoleCode[] = (userRoles ?? [])
    .map((ur: Record<string, unknown>) => {
      const rolesData = ur.roles as { code: string } | null;
      return rolesData?.code as RoleCode;
    })
    .filter(Boolean);

  // Get permissions for user's roles
  let permissions: string[] = [];

  if (isOwner) {
    // Owner has all permissions — no need to query
    permissions = ["*"];
  } else if (roles.length > 0) {
    const { data: rolePermissions } = await supabase
      .from("role_permissions")
      .select(`
        permissions (code)
      `)
      .in(
        "role_id",
        (userRoles ?? []).map((ur: Record<string, unknown>) => ur.role_id)
      );

    permissions = [
      ...new Set(
        (rolePermissions ?? [])
          .map((rp: Record<string, unknown>) => {
            const permData = rp.permissions as { code: string } | null;
            return permData?.code;
          })
          .filter(Boolean) as string[]
      ),
    ];
  }

  return {
    id: user.id,
    profile: profile as Profile,
    roles,
    permissions,
    isOwner,
    isAdmin,
  };
}

/**
 * Require authentication. Throws if not authenticated.
 * Use in server actions and route handlers.
 */
export async function requireAuth(): Promise<SessionUser> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    throw new Error("Authentication required");
  }
  return sessionUser;
}
