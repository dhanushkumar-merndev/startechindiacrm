import { createClient } from "@/lib/supabase/server";

/**
 * Write an audit log entry.
 *
 * Per AGENTS.md §66 — audit privileged or material changes.
 * This should be called from server actions and route handlers.
 */
export async function writeAuditLog({
  actorUserId,
  action,
  entityType,
  entityId,
  before,
  after,
  metadata,
}: {
  actorUserId: string;
  action: string;
  entityType: string;
  entityId?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}) {
  const supabase = await createClient();

  const { error } = await supabase.from("audit_logs").insert({
    actor_user_id: actorUserId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    before_json: before ?? null,
    after_json: after ?? null,
    metadata_json: metadata ?? null,
  });

  if (error) {
    // Log but don't throw — audit failure should not break business operations
    console.error("Audit log write failed:", error);
  }
}
