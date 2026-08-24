import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format } from "date-fns";
import { Building2, Mail, Phone, MapPin, Target, CalendarCheck } from "lucide-react";

export const metadata = {
  title: "Lead Details",
};

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.LEADS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  // Note: RLS ensures users only see leads they are allowed to see
  const { data: lead, error } = await supabase
    .from("leads")
    .select(`
      *,
      contact:contacts(*),
      service:services(name),
      assigned_to_user:profiles!leads_assigned_to_fkey(full_name),
      created_by_user:profiles!leads_created_by_fkey(full_name)
    `)
    .eq("id", id)
    .single();

  if (error || !lead) {
    notFound();
  }

  const { data: activities } = await supabase
    .from("lead_activities")
    .select(`*, actor:profiles(full_name)`)
    .eq("lead_id", id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{lead.contact?.name || "Unknown Lead"}</h1>
            <Badge variant="outline">{lead.display_id}</Badge>
            <Badge variant={
              lead.status === 'CONVERTED' ? 'default' : 
              lead.status === 'LOST' || lead.status === 'DISQUALIFIED' ? 'destructive' :
              'secondary'
            }>
              {lead.status.replace("_", " ")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Created on {format(new Date(lead.created_at), "PPP")} by {lead.created_by_user?.full_name || "System"}
          </p>
        </div>
        <div className="flex gap-2">
          {hasPermission(user, PERMISSIONS.MEETINGS_CREATE) && (
            <Button variant="outline">
              <CalendarCheck className="mr-2 h-4 w-4" />
              Schedule Meeting
            </Button>
          )}
          {hasPermission(user, PERMISSIONS.OPPORTUNITIES_CREATE) && (
            <Button>
              <Target className="mr-2 h-4 w-4" />
              Convert to Opportunity
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Column - Details */}
        <div className="space-y-6 md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 mb-4">
                <div>
                  <div className="text-sm text-muted-foreground">Service</div>
                  <div className="font-medium">{lead.service?.name || "Not specified"}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Budget Range</div>
                  <div className="font-medium">{lead.budget_range || "Not specified"}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Source</div>
                  <div className="font-medium">{lead.source}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Assigned To</div>
                  <div className="font-medium">{lead.assigned_to_user?.full_name || "Unassigned"}</div>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="text-sm text-muted-foreground mb-1">Requirement Summary</div>
                <div className="p-3 bg-muted rounded-md text-sm whitespace-pre-wrap">
                  {lead.requirement_summary || "No summary provided."}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {!activities || activities.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No activities recorded yet.</p>
                ) : (
                  activities.map((activity: any) => (
                    <div key={activity.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                        <div className="w-px h-full bg-border flex-1 my-1" />
                      </div>
                      <div className="pb-4 flex-1">
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm font-medium">{activity.activity_type.replace(/_/g, " ")}</span>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(activity.created_at), "MMM d, h:mm a")}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {activity.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          By {activity.actor?.full_name || "System"}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Contact info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                  <span className="font-semibold">{lead.contact?.name?.charAt(0) || "?"}</span>
                </div>
                <div>
                  <div className="text-sm font-medium">{lead.contact?.name}</div>
                  <div className="text-xs text-muted-foreground">Primary Contact</div>
                </div>
              </div>
              
              <div className="space-y-3 pt-4 border-t">
                {lead.contact?.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{lead.contact.email}</span>
                  </div>
                )}
                {lead.contact?.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{lead.contact.phone}</span>
                  </div>
                )}
                {lead.contact?.company && (
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>{lead.contact.company}</span>
                  </div>
                )}
                {lead.contact?.location && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{lead.contact.location}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
