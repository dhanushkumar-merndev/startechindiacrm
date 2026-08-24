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
  title: "Invoices",
};

export default async function InvoicesPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.INVOICES_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: invoices, error } = await supabase
    .from("invoices")
    .select(`
      id,
      invoice_number,
      status,
      issue_date,
      due_date,
      total,
      amount_paid,
      created_at,
      contact:contacts(name, company),
      project:projects(name)
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Invoices</h1>
          <p className="text-sm text-muted-foreground">
            Manage billing, receipts, and receivables.
          </p>
        </div>
        {hasPermission(user, PERMISSIONS.INVOICES_CREATE) && (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Invoice
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice No</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Total (₹)</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!invoices || invoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="h-24 text-center">
                    No invoices found.
                  </TableCell>
                </TableRow>
              ) : (
                invoices.map((inv: any) => {
                  const balance = inv.total - inv.amount_paid;
                  return (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium">
                        <Link href={`/accounts/invoices/${inv.id}`} className="hover:underline">
                          {inv.invoice_number}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{inv.contact?.name}</span>
                        {inv.contact?.company && (
                          <span className="text-xs text-muted-foreground block">{inv.contact.company}</span>
                        )}
                      </TableCell>
                      <TableCell className="max-w-[150px] truncate">
                        {inv.project?.name || "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(inv.issue_date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(inv.due_date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {Number(inv.total).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {balance > 0 ? (
                          <span className="text-destructive font-medium">{Number(balance).toLocaleString()}</span>
                        ) : (
                          <span className="text-emerald-600 font-medium">0</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          inv.status === 'PAID' ? 'default' : 
                          inv.status === 'OVERDUE' || inv.status === 'CANCELLED' ? 'destructive' :
                          inv.status === 'PARTIALLY_PAID' ? 'secondary' : 'outline'
                        }>
                          {inv.status.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" render={<Link href={`/accounts/invoices/${inv.id}`} />}>
                          <FileText className="h-4 w-4" />
                          <span className="sr-only">View</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
