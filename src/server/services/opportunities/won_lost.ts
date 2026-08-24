"use server";

import { createClient } from "@/lib/supabase/server";
import { getSessionUser, requireAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { writeAuditLog } from "@/lib/audit";
import { revalidatePath } from "next/cache";

/**
 * Marks an opportunity as WON.
 * Per §47, this is a critical commercial step.
 */
export async function markOpportunityWonAction(opportunityId: string) {
  const user = await requireAuth();
  
  if (!hasPermission(user, PERMISSIONS.OPPORTUNITIES_WON_LOST)) {
    throw new Error("Permission denied: Cannot mark opportunities won or lost");
  }

  const supabase = await createClient();
  
  const { data: oldOpp } = await supabase.from("opportunities").select("*").eq("id", opportunityId).single();
  if (!oldOpp) throw new Error("Opportunity not found");
  if (oldOpp.stage === "WON") return oldOpp;
  
  const { data: updatedOpp, error } = await supabase
    .from("opportunities")
    .update({ 
      stage: "WON",
      won_at: new Date().toISOString()
    })
    .eq("id", opportunityId)
    .select()
    .single();
    
  if (error) throw new Error(`Failed to update opportunity: ${error.message}`);
  
  // Audit
  await writeAuditLog({
    actorUserId: user.id,
    action: "MARK_WON",
    entityType: "opportunity",
    entityId: opportunityId,
    before: oldOpp,
    after: updatedOpp
  });
  
  revalidatePath(`/opportunities/${opportunityId}`);
  revalidatePath("/opportunities");
  
  return updatedOpp;
}

/**
 * Marks an opportunity as LOST with a reason.
 * Per §48.
 */
export async function markOpportunityLostAction(opportunityId: string, lostReason: string) {
  const user = await requireAuth();
  
  if (!hasPermission(user, PERMISSIONS.OPPORTUNITIES_WON_LOST)) {
    throw new Error("Permission denied: Cannot mark opportunities won or lost");
  }

  const supabase = await createClient();
  
  const { data: oldOpp } = await supabase.from("opportunities").select("*").eq("id", opportunityId).single();
  if (!oldOpp) throw new Error("Opportunity not found");
  if (oldOpp.stage === "LOST") return oldOpp;
  
  const { data: updatedOpp, error } = await supabase
    .from("opportunities")
    .update({ 
      stage: "LOST",
      lost_reason: lostReason,
      lost_at: new Date().toISOString()
    })
    .eq("id", opportunityId)
    .select()
    .single();
    
  if (error) throw new Error(`Failed to update opportunity: ${error.message}`);
  
  // Audit
  await writeAuditLog({
    actorUserId: user.id,
    action: "MARK_LOST",
    entityType: "opportunity",
    entityId: opportunityId,
    before: oldOpp,
    after: updatedOpp
  });
  
  revalidatePath(`/opportunities/${opportunityId}`);
  revalidatePath("/opportunities");
  
  return updatedOpp;
}
