import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, Briefcase, Plus } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const metadata = {
  title: "Projects",
};

export default async function ProjectsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.PROJECTS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: projects, error } = await supabase
    .from("projects")
    .select(`
      id,
      display_id,
      name,
      status,
      target_end_date,
      created_at,
      contact:contacts(name, company),
      manager:profiles!projects_manager_id_fkey(full_name)
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">
            Manage project delivery, teams, and timelines.
          </p>
        </div>
        {hasPermission(user, PERMISSIONS.PROJECTS_CREATE) && (
          <Button render={<Link href="/projects/new" />}>
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project ID</TableHead>
                <TableHead>Project Name</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Manager</TableHead>
                <TableHead>Target Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!projects || projects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No active projects.
                  </TableCell>
                </TableRow>
              ) : (
                projects.map((prj: any) => (
                  <TableRow key={prj.id}>
                    <TableCell className="font-medium">
                      <Link href={`/projects/${prj.id}`} className="hover:underline">
                        {prj.display_id}
                      </Link>
                    </TableCell>
                    <TableCell className="font-medium">
                      {prj.name}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{prj.contact?.name || "Unknown"}</span>
                        {prj.contact?.company && (
                          <span className="text-xs text-muted-foreground">{prj.contact.company}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        prj.status === 'DELIVERED' || prj.status === 'CLOSED' ? 'default' : 
                        prj.status === 'BLOCKED' ? 'destructive' :
                        'secondary'
                      }>
                        {prj.status.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {prj.manager?.full_name || "Unassigned"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {prj.target_end_date ? format(new Date(prj.target_end_date), "MMM d, yyyy") : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" render={<Link href={`/projects/${prj.id}`} />}>
                        <Briefcase className="h-4 w-4" />
                        <span className="sr-only">View</span>
                      </Button>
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
