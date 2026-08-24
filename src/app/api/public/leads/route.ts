import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ingestLead } from "@/server/services/leads/ingest";

// Rate limiting would ideally be implemented here using a DB table or Edge config, 
// since Redis is out of scope for MVP (§4).

// §32 - Validate request
const websiteLeadSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().min(10).max(20),
  email: z.string().email().optional().or(z.literal("")),
  service_id: z.string().uuid().optional(),
  requirement_summary: z.string().max(1000).optional(),
  
  // Marketing / Attribution (§33)
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  landing_url: z.string().url().optional(),
  
  // Security
  token: z.string().optional(), // In reality, verify reCAPTCHA or CSRF token here
});

export async function POST(req: NextRequest) {
  try {
    // 1. Validate JSON
    const body = await req.json();
    const result = websiteLeadSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.format() },
        { status: 400 }
      );
    }
    
    const data = result.data;
    
    // 2. Generate a pseudo-external ID for website leads (since they don't have a provider ID)
    // We use a combination of timestamp and a random string, or hash of the payload
    const externalId = `WEB-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    
    // 3. Map to Canonical Lead (§38)
    const canonicalLead = {
      provider: "WEBSITE" as const,
      external_id: externalId,
      name: data.name,
      phone: data.phone,
      email: data.email,
      service_id: data.service_id,
      requirement_summary: data.requirement_summary,
      
      utm_source: data.utm_source,
      utm_medium: data.utm_medium,
      utm_campaign: data.utm_campaign,
      landing_url: data.landing_url,
    };
    
    // 4. Ingest
    await ingestLead(canonicalLead);
    
    // §32: Return a generic safe response
    return NextResponse.json(
      { success: true, message: "Thank you for your enquiry. Our team will contact you shortly." },
      { status: 201 }
    );
    
  } catch (error: any) {
    console.error("[Website Lead API Error]", error);
    // Return generic error so we don't leak DB schema details
    return NextResponse.json(
      { error: "Internal server error. Please try again later." },
      { status: 500 }
    );
  }
}
