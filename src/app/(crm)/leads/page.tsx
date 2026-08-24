import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserPlus, MoreHorizontal, FileText, Phone, Mail } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const metadata = {
  title: "Leads",
};

export default async function LeadsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.LEADS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  // Note: RLS ensures users only see leads they are allowed to see
  const { data: leads, error } = await supabase
    .from("leads")
    .select(`
      id,
      display_id,
      source,
      status,
      created_at,
      contact:contacts(name, email, phone)
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
          <p className="text-sm text-muted-foreground">
            Manage inquiries, qualification, and sales pipeline.
          </p>
        </div>
        {hasPermission(user, PERMISSIONS.LEADS_CREATE) && (
          <Button>
            <UserPlus className="mr-2 h-4 w-4" />
            New Lead
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lead ID</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!leads || leads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No leads found.
                  </TableCell>
                </TableRow>
              ) : (
                leads.map((lead: any) => (
                  <TableRow key={lead.id}>
                    <TableCell className="font-medium">
                      <Link href={`/leads/${lead.id}`} className="hover:underline">
                        {lead.display_id}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{lead.contact?.name || "Unknown"}</span>
                        <div className="flex items-center text-xs text-muted-foreground gap-2">
                          {lead.contact?.email && (
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" /> {lead.contact.email}
                            </span>
                          )}
                          {lead.contact?.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" /> {lead.contact.phone}
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{lead.source}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        lead.status === 'CONVERTED' ? 'default' : 
                        lead.status === 'LOST' || lead.status === 'DISQUALIFIED' ? 'destructive' :
                        'secondary'
                      }>
                        {lead.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(lead.created_at), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" render={<Link href={`/leads/${lead.id}`} />}>
                        <FileText className="h-4 w-4" />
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
