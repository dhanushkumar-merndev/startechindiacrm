import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format } from "date-fns";
import { Building2, Mail, Phone, MapPin, Edit, Target, FolderKanban } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Client Profile",
};

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.CLIENTS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  // Customer 360 View (§88)
  const { data: contact, error } = await supabase
    .from("contacts")
    .select(`
      *,
      leads(id, display_id, status, created_at, source),
      opportunities(id, display_id, title, stage, estimated_value, created_at)
    `)
    .eq("id", id)
    .single();

  if (error || !contact) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
            {contact.name?.charAt(0) || "?"}
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{contact.name}</h1>
            {contact.company && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <Building2 className="h-4 w-4" /> {contact.company}
              </p>
            )}
          </div>
        </div>
        {hasPermission(user, PERMISSIONS.CLIENTS_EDIT) && (
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Contact Details */}
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="text-lg">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {contact.email && (
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">Email</div>
                  <div className="text-sm text-muted-foreground">{contact.email}</div>
                </div>
              </div>
            )}
            
            {contact.phone && (
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">Phone</div>
                  <div className="text-sm text-muted-foreground">{contact.phone}</div>
                </div>
              </div>
            )}
            
            {contact.location && (
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">Location</div>
                  <div className="text-sm text-muted-foreground">{contact.location}</div>
                </div>
              </div>
            )}
            
            {contact.notes && (
              <div className="pt-4 border-t mt-4">
                <div className="text-sm font-medium mb-1">Notes</div>
                <div className="text-sm text-muted-foreground whitespace-pre-wrap">{contact.notes}</div>
              </div>
            )}
            
            <div className="pt-4 border-t mt-4">
              <div className="text-xs text-muted-foreground">
                Added {format(new Date(contact.created_at), "PPP")}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer 360 View - Related Records */}
        <div className="md:col-span-2 space-y-6">
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg">Opportunities</CardTitle>
                <CardDescription>Commercial deals and requirements</CardDescription>
              </div>
              <Target className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {!contact.opportunities || contact.opportunities.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No opportunities associated with this client.</p>
              ) : (
                <div className="space-y-4 mt-4">
                  {contact.opportunities.map((opp: any) => (
                    <div key={opp.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                      <div>
                        <Link href={`/opportunities/${opp.id}`} className="font-medium hover:underline flex items-center gap-2">
                          {opp.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">{opp.display_id}</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs font-medium text-muted-foreground">
                            {opp.estimated_value ? `₹${Number(opp.estimated_value).toLocaleString()}` : "Value TBA"}
                          </span>
                        </div>
                      </div>
                      <Badge variant="secondary">{opp.stage.replace(/_/g, " ")}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg">Leads & Enquiries</CardTitle>
                <CardDescription>Initial contacts and qualification</CardDescription>
              </div>
              <FolderKanban className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {!contact.leads || contact.leads.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No leads associated with this client.</p>
              ) : (
                <div className="space-y-4 mt-4">
                  {contact.leads.map((lead: any) => (
                    <div key={lead.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                      <div>
                        <Link href={`/leads/${lead.id}`} className="font-medium hover:underline flex items-center gap-2">
                          {lead.display_id}
                        </Link>
                        <div className="text-xs text-muted-foreground mt-1">
                          Source: {lead.source} • {format(new Date(lead.created_at), "MMM d, yyyy")}
                        </div>
                      </div>
                      <Badge variant="outline">{lead.status.replace(/_/g, " ")}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          
        </div>
      </div>
    </div>
  );
}
