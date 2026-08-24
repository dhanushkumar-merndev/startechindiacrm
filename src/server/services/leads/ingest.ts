import { createClient } from "@/lib/supabase/server";

export interface CanonicalLead {
  provider: "WEBSITE" | "META" | "MANUAL" | "OTHER";
  external_id: string; // Used for idempotency
  name: string;
  phone: string;
  email?: string;
  source_detail?: string;
  service_id?: string;
  requirement_summary?: string;
  budget_range?: string;
  
  // Marketing Metadata
  campaign_name?: string;
  form_name?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  landing_url?: string;
}

/**
 * Normalizes phone numbers for duplicate detection per §22.
 */
function normalizePhone(phone: string): string {
  if (!phone) return "";
  const hasPlus = phone.startsWith("+");
  const digits = phone.replace(/\D/g, "");
  return hasPlus ? `+${digits}` : digits;
}

/**
 * Canonical Lead Ingestion Service (§38, §22)
 * Handles:
 * 1. Idempotency Check
 * 2. Normalization
 * 3. Contact Matching (Duplicate Detection)
 * 4. Lead Creation
 * 5. Assignment routing
 */
export async function ingestLead(payload: CanonicalLead) {
  const supabase = await createClient(); // Service role must be used if called from webhooks
  
  // Note: For real webhooks, we'd use the Admin Client (service_role) 
  // because there is no user session. The proxy ensures route handlers can do this safely.
  
  // 1. Idempotency Check (§37)
  const { data: existingEvent } = await supabase
    .from("integration_events")
    .select("id, status")
    .eq("provider", payload.provider)
    .eq("external_event_id", payload.external_id)
    .single();
    
  if (existingEvent && existingEvent.status === "SUCCEEDED") {
    console.log(`[Ingest] Idempotency hit: Lead already processed. (${payload.external_id})`);
    return { success: true, duplicate: true };
  }

  // 2. Normalization (§22)
  const phoneNormalized = payload.phone ? normalizePhone(payload.phone) : null;
  const emailNormalized = payload.email ? payload.email.trim().toLowerCase() : null;
  
  // 3. Contact Matching
  let contactId = null;
  
  if (emailNormalized) {
    const { data: c } = await supabase
      .from("contacts")
      .select("id")
      .eq("email_normalized", emailNormalized)
      .single();
    if (c) contactId = c.id;
  }
  
  if (!contactId && phoneNormalized) {
    const { data: c } = await supabase
      .from("contacts")
      .select("id")
      .eq("phone_normalized", phoneNormalized)
      .single();
    if (c) contactId = c.id;
  }
  
  if (!contactId) {
    // Create new contact
    const { data: newContact, error: contactError } = await supabase
      .from("contacts")
      .insert({
        name: payload.name,
        phone: payload.phone || null,
        phone_normalized: phoneNormalized,
        email: payload.email || null,
        email_normalized: emailNormalized,
      })
      .select()
      .single();
      
    if (contactError) throw new Error(`Contact creation failed: ${contactError.message}`);
    contactId = newContact.id;
  }
  
  // 4. Lead Creation & Marketing Metadata (§33, §38)
  const leadSourceMap: Record<string, string> = {
    "WEBSITE": "WEBSITE",
    "META": "META_FACEBOOK", // Or Instagram, determined by detail
    "MANUAL": "MANUAL",
    "OTHER": "OTHER"
  };
  
  const { data: newLead, error: leadError } = await supabase
    .from("leads")
    .insert({
      contact_id: contactId,
      source: leadSourceMap[payload.provider] || "OTHER",
      service_id: payload.service_id || null,
      requirement_summary: payload.requirement_summary || null,
      budget_range: payload.budget_range || null,
      
      source_detail: payload.source_detail || null,
      campaign_name: payload.campaign_name || null,
      form_name: payload.form_name || null,
      external_lead_id: payload.external_id,
      
      utm_source: payload.utm_source || null,
      utm_medium: payload.utm_medium || null,
      utm_campaign: payload.utm_campaign || null,
      landing_url: payload.landing_url || null,
      
      status: "NEW"
    })
    .select()
    .single();
    
  if (leadError) throw new Error(`Lead creation failed: ${leadError.message}`);
  
  // 5. Initial Activity
  await supabase.from("lead_activities").insert({
    lead_id: newLead.id,
    activity_type: "LEAD_CREATED",
    description: `Lead ingested automatically via ${payload.provider}`
  });
  
  // Note: Assignment Rules execution would run here (§39)
  // For MVP, they go into UNASSIGNED queue.
  
  return { success: true, lead_id: newLead.id };
}
