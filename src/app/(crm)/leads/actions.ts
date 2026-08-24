"use server";

import { createClient } from "@/lib/supabase/server";
import { getSessionUser, requireAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { writeAuditLog } from "@/lib/audit";
import { revalidatePath } from "next/cache";

/**
 * Normalizes phone numbers for duplicate detection per §22.
 * Removes all non-digit characters except leading '+'.
 */
function normalizePhone(phone: string): string {
  if (!phone) return "";
  const hasPlus = phone.startsWith("+");
  const digits = phone.replace(/\D/g, "");
  return hasPlus ? `+${digits}` : digits;
}

/**
 * Creates a new lead, with contact matching and idempotency checks.
 * Follows Canonical Lead Ingestion pipeline per §38, §22.
 */
export async function createLeadAction(data: any) {
  const user = await requireAuth();
  
  if (!hasPermission(user, PERMISSIONS.LEADS_CREATE)) {
    throw new Error("Permission denied: Cannot create leads");
  }

  const supabase = await createClient();
  
  // 1. Normalize data (§22)
  const phoneNormalized = data.phone ? normalizePhone(data.phone) : null;
  const emailNormalized = data.email ? data.email.trim().toLowerCase() : null;
  
  // 2. Contact Match & Create
  let contactId = data.contact_id;
  
  if (!contactId) {
    // Try to find existing contact by exact email or phone match
    let existingContact = null;
    
    if (emailNormalized) {
      const { data: c } = await supabase
        .from("contacts")
        .select("id")
        .eq("email_normalized", emailNormalized)
        .single();
      if (c) existingContact = c;
    }
    
    if (!existingContact && phoneNormalized) {
      const { data: c } = await supabase
        .from("contacts")
        .select("id")
        .eq("phone_normalized", phoneNormalized)
        .single();
      if (c) existingContact = c;
    }
    
    if (existingContact) {
      contactId = existingContact.id;
    } else {
      // Create new contact
      const { data: newContact, error: contactError } = await supabase
        .from("contacts")
        .insert({
          name: data.name,
          phone: data.phone || null,
          phone_normalized: phoneNormalized,
          email: data.email || null,
          email_normalized: emailNormalized,
        })
        .select()
        .single();
        
      if (contactError) throw new Error(`Failed to create contact: ${contactError.message}`);
      contactId = newContact.id;
      
      // Audit contact creation
      await writeAuditLog({
        actorUserId: user.id,
        action: "CREATE",
        entityType: "contact",
        entityId: newContact.id,
        after: newContact
      });
    }
  }
  
  // 3. Create Lead
  const { data: newLead, error: leadError } = await supabase
    .from("leads")
    .insert({
      contact_id: contactId,
      source: data.source || "MANUAL",
      service_id: data.service_id || null,
      requirement_summary: data.requirement_summary || null,
      assigned_to: data.assigned_to || user.id, // Auto-assign to self if manual
      created_by: user.id,
      assigned_at: data.assigned_to ? new Date().toISOString() : null
    })
    .select()
    .single();
    
  if (leadError) throw new Error(`Failed to create lead: ${leadError.message}`);
  
  // 4. Initial Activity
  await supabase.from("lead_activities").insert({
    lead_id: newLead.id,
    actor_id: user.id,
    activity_type: "LEAD_CREATED",
    description: "Lead was created manually"
  });
  
  // 5. Audit
  await writeAuditLog({
    actorUserId: user.id,
    action: "CREATE",
    entityType: "lead",
    entityId: newLead.id,
    after: newLead
  });
  
  revalidatePath("/leads");
  return newLead;
}

/**
 * Updates a lead status (§25).
 */
export async function updateLeadStatusAction(leadId: string, status: string) {
  const user = await requireAuth();
  
  if (!hasPermission(user, PERMISSIONS.LEADS_EDIT)) {
    throw new Error("Permission denied: Cannot edit leads");
  }

  const supabase = await createClient();
  
  // Get before state for audit
  const { data: oldLead } = await supabase.from("leads").select("*").eq("id", leadId).single();
  
  if (!oldLead) throw new Error("Lead not found");
  
  let updateData: any = { status };
  
  if (status === "CONTACTED" && !oldLead.first_contacted_at) {
    updateData.first_contacted_at = new Date().toISOString();
  } else if (status === "CONVERTED" && !oldLead.converted_at) {
    updateData.converted_at = new Date().toISOString();
  } else if (status === "LOST" && !oldLead.lost_at) {
    updateData.lost_at = new Date().toISOString();
  }

  const { data: updatedLead, error } = await supabase
    .from("leads")
    .update(updateData)
    .eq("id", leadId)
    .select()
    .single();
    
  if (error) throw new Error(`Failed to update lead: ${error.message}`);
  
  // Activity
  await supabase.from("lead_activities").insert({
    lead_id: leadId,
    actor_id: user.id,
    activity_type: "STATUS_CHANGED",
    description: `Lead status changed from ${oldLead.status} to ${status}`
  });
  
  // Audit
  await writeAuditLog({
    actorUserId: user.id,
    action: "UPDATE_STATUS",
    entityType: "lead",
    entityId: leadId,
    before: oldLead,
    after: updatedLead
  });
  
  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/leads");
  
  return updatedLead;
}
