import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Briefcase, FileText, IndianRupee, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { SalesFunnelChart } from "@/components/charts/sales-funnel";
import { LeadSourceBarChart } from "@/components/charts/lead-source-bar";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const supabase = await createClient();

  // Basic Metrics
  const { count: leadsCount } = await supabase.from("leads").select("*", { count: "exact", head: true });
  const { count: oppsCount } = await supabase.from("opportunities").select("*", { count: "exact", head: true }).not("stage", "in", '("WON","LOST")');
  const { count: projectsCount } = await supabase.from("projects").select("*", { count: "exact", head: true }).not("status", "in", '("DELIVERED","CLOSED")');
  const { count: tasksCount } = await supabase.from("project_tasks").select("*", { count: "exact", head: true }).eq("assigned_to", user.id).not("status", "in", '("DONE","CANCELLED")');

  // Chart Data (Mock aggregation for now, ideally done via DB view or RPC)
  const funnelData = [
    { value: 100, name: 'Total Leads' },
    { value: 65, name: 'Contacted' },
    { value: 40, name: 'Qualified' },
    { value: 25, name: 'Opportunities' },
    { value: 10, name: 'Won' }
  ];

  const leadSourcesData = [
    { source: "Website", count: 45 },
    { source: "Meta Ads", count: 30 },
    { source: "Referral", count: 15 },
    { source: "Walk-in", count: 10 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your CRM activities and business metrics.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" render={<Link href="/reports" />}>
            View Reports
          </Button>
          <Button size="sm" render={<Link href="/leads/new" />}>
            New Lead
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leadsCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center">
              <ArrowUpRight className="h-3 w-3 text-emerald-500 mr-1" />
              +12% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Pipeline</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{oppsCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Open opportunities</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projectsCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">In progress or planning</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Tasks</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tasksCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Require your action</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sales Pipeline Funnel</CardTitle>
            <CardDescription>Conversion tracking from Lead to Won</CardDescription>
          </CardHeader>
          <CardContent>
            <SalesFunnelChart data={funnelData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lead Sources</CardTitle>
            <CardDescription>Volume of incoming leads by source channel</CardDescription>
          </CardHeader>
          <CardContent>
            <LeadSourceBarChart data={leadSourcesData} />
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity List - Mocked for MVP visual completeness */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border bg-muted">
                  <span className="text-xs font-semibold">Sys</span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">System executed automated workflow</p>
                  <p className="text-xs text-muted-foreground">Follow-up reminder sent to Sales Team.</p>
                </div>
                <div className="ml-auto text-xs text-muted-foreground">Just now</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
