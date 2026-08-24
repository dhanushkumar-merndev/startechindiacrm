import type { SessionUser } from "@/types/auth";
import type { PermissionCode } from "./constants";

/**
 * Check if a session user has a specific permission.
 *
 * Owner has all permissions implicitly (§10).
 * Admin/Staff permissions are the union of their role bundles (§11).
 *
 * NOTE: This is a server-side check. Frontend hiding is UX only (§18).
 */
export function hasPermission(
  user: SessionUser,
  permission: PermissionCode
): boolean {
  // Owner has unrestricted access
  if (user.isOwner) return true;

  // Wildcard check (should only be owner, but safety net)
  if (user.permissions.includes("*")) return true;

  return user.permissions.includes(permission);
}

/**
 * Check if a session user has ALL of the specified permissions.
 */
export function hasAllPermissions(
  user: SessionUser,
  permissions: PermissionCode[]
): boolean {
  return permissions.every((p) => hasPermission(user, p));
}

/**
 * Check if a session user has ANY of the specified permissions.
 */
export function hasAnyPermission(
  user: SessionUser,
  permissions: PermissionCode[]
): boolean {
  return permissions.some((p) => hasPermission(user, p));
}

/**
 * Require a specific permission. Throws if the user lacks it.
 * Use in server actions and route handlers.
 */
export function requirePermission(
  user: SessionUser,
  permission: PermissionCode
): void {
  if (!hasPermission(user, permission)) {
    throw new Error(`Permission denied: ${permission}`);
  }
}

/**
 * Check if a session user has a specific role.
 */
export function hasRole(
  user: SessionUser,
  roleCode: string
): boolean {
  if (user.isOwner) return true;
  return user.roles.includes(roleCode as SessionUser["roles"][number]);
}
