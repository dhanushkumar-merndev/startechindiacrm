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
import { FileText, Plus } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const metadata = {
  title: "Quotations",
};

export default async function QuotationsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.QUOTATIONS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: quotations, error } = await supabase
    .from("quotations")
    .select(`
      id,
      quotation_number,
      current_version,
      status,
      valid_until,
      created_at,
      contact:contacts(name, company),
      opportunity:opportunities(title)
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Quotations</h1>
          <p className="text-sm text-muted-foreground">
            Manage commercial estimates, versions, and approvals.
          </p>
        </div>
        {hasPermission(user, PERMISSIONS.QUOTATIONS_CREATE) && (
          <Button render={<Link href="/quotations/new" />}>
            <Plus className="mr-2 h-4 w-4" />
            New Quotation
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quotation No</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Opportunity</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Valid Until</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!quotations || quotations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No quotations found.
                  </TableCell>
                </TableRow>
              ) : (
                quotations.map((qt: any) => (
                  <TableRow key={qt.id}>
                    <TableCell className="font-medium">
                      <Link href={`/quotations/${qt.id}`} className="hover:underline">
                        {qt.quotation_number}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{qt.contact?.name || "Unknown"}</span>
                        {qt.contact?.company && (
                          <span className="text-xs text-muted-foreground">{qt.contact.company}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {qt.opportunity?.title || "—"}
                    </TableCell>
                    <TableCell>v{qt.current_version}</TableCell>
                    <TableCell>
                      <Badge variant={
                        qt.status === 'ACCEPTED' ? 'default' : 
                        qt.status === 'REJECTED' || qt.status === 'EXPIRED' ? 'destructive' :
                        qt.status === 'SENT' ? 'secondary' : 'outline'
                      }>
                        {qt.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {qt.valid_until ? format(new Date(qt.valid_until), "MMM d, yyyy") : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" render={<Link href={`/quotations/${qt.id}`} />}>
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
