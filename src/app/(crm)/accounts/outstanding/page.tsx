import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle, FileText, ChevronRight } from "lucide-react";
import Link from "next/link";
import { format, isPast, differenceInDays } from "date-fns";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Outstanding Receivables",
};

export default async function OutstandingPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.INVOICES_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  // Get overdue and unpaid invoices
  const { data: invoices, error } = await supabase
    .from("invoices")
    .select(`
      id,
      invoice_number,
      status,
      due_date,
      total,
      amount_paid,
      contact:contacts(name, phone)
    `)
    .not("status", "in", '("PAID","CANCELLED","DRAFT")')
    .order("due_date", { ascending: true });

  const totalOutstanding = invoices?.reduce((sum, inv) => sum + (inv.total - inv.amount_paid), 0) || 0;
  const overdueCount = invoices?.filter(inv => isPast(new Date(inv.due_date))).length || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Outstanding Receivables</h1>
        <p className="text-sm text-muted-foreground">
          Track unpaid invoices and overdue payments.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹{totalOutstanding.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across {invoices?.length || 0} active invoices
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overdue Invoices</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{overdueCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Requires immediate follow-up
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice No</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Balance Due</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!invoices || invoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    No outstanding invoices. Great job!
                  </TableCell>
                </TableRow>
              ) : (
                invoices.map((inv: any) => {
                  const balance = inv.total - inv.amount_paid;
                  const isOverdue = isPast(new Date(inv.due_date));
                  const daysOverdue = isOverdue ? differenceInDays(new Date(), new Date(inv.due_date)) : 0;
                  
                  return (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium">
                        <Link href={`/accounts/invoices/${inv.id}`} className="hover:underline">
                          {inv.invoice_number}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{inv.contact?.name}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">{inv.contact?.phone || "—"}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className={`${isOverdue ? 'text-destructive font-medium' : ''}`}>
                            {format(new Date(inv.due_date), "MMM d, yyyy")}
                          </span>
                          {isOverdue && (
                            <span className="text-xs text-destructive">
                              {daysOverdue} days overdue
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        ₹{Number(inv.total).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-medium text-destructive">
                        ₹{Number(balance).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" render={<Link href={`/accounts/invoices/${inv.id}`} />}>
                          View <ChevronRight className="ml-1 h-3 w-3" />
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
