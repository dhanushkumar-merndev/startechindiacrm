import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MessageSquare, Globe, RefreshCcw, Activity } from "lucide-react";
import { format } from "date-fns";

export const metadata = {
  title: "Integrations",
};

export default async function IntegrationsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.ADMIN_INTEGRATIONS)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  // Fetch Connections
  const { data: connections } = await supabase
    .from("integration_connections")
    .select("*")
    .order("created_at", { ascending: false });
    
  // Fetch recent events
  const { data: events } = await supabase
    .from("integration_events")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  const metaConnection = connections?.find(c => c.provider === 'META');
  const websiteConnection = connections?.find(c => c.provider === 'WEBSITE');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Integrations & Webhooks</h1>
        <p className="text-sm text-muted-foreground">
          Manage connections to external lead sources and view webhook activity.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Meta Integration Card */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between pb-2">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                Meta Lead Ads
              </CardTitle>
              <CardDescription>Receive leads instantly from Facebook and Instagram.</CardDescription>
            </div>
            <Badge variant={metaConnection?.status === 'ACTIVE' ? 'default' : 'secondary'}>
              {metaConnection?.status || 'NOT CONFIGURED'}
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                Requires a Meta App configured with Webhooks subscribed to the `leadgen` field.
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">Configure</Button>
                <Button variant="ghost" size="sm" className="text-muted-foreground">
                  <RefreshCcw className="mr-2 h-4 w-4" /> Sync Pages
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Website Integration Card */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between pb-2">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-slate-700" />
                Website Forms
              </CardTitle>
              <CardDescription>Public API endpoint for standard website forms.</CardDescription>
            </div>
            <Badge variant={websiteConnection?.status === 'ACTIVE' ? 'default' : 'secondary'}>
              {websiteConnection?.status || 'ACTIVE'}
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-4">
              <div className="text-sm">
                <span className="text-muted-foreground block mb-1">Endpoint URL:</span>
                <code className="bg-muted px-2 py-1 rounded text-xs select-all">POST /api/public/leads</code>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">View Documentation</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Webhook Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-muted-foreground" />
            Recent Webhook Activity
          </CardTitle>
          <CardDescription>The last 10 ingestion events from all providers.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Event ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!events || events.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    No webhook events recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                events.map((event: any) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-medium">
                      {event.provider}
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {event.external_event_id}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        event.status === 'SUCCEEDED' ? 'default' : 
                        event.status === 'FAILED' || event.status === 'DEAD' ? 'destructive' :
                        'secondary'
                      }>
                        {event.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(event.created_at), "MMM d, h:mm a")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
