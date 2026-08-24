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
import { Plus, CreditCard } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const metadata = {
  title: "Payments",
};

export default async function PaymentsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.PAYMENTS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: payments, error } = await supabase
    .from("payments")
    .select(`
      id,
      receipt_number,
      amount,
      payment_date,
      payment_method,
      reference_number,
      created_at,
      contact:contacts(name),
      invoice:invoices(id, invoice_number)
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payments & Receipts</h1>
          <p className="text-sm text-muted-foreground">
            Log and view incoming payments and generated receipts.
          </p>
        </div>
        {hasPermission(user, PERMISSIONS.PAYMENTS_CREATE) && (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Record Payment
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Invoice</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead className="text-right">Amount (₹)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!payments || payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No payments recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                payments.map((payment: any) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">
                      {payment.receipt_number}
                    </TableCell>
                    <TableCell>
                      {format(new Date(payment.payment_date), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      {payment.contact?.name || "Unknown"}
                    </TableCell>
                    <TableCell>
                      {payment.invoice ? (
                        <Link href={`/accounts/invoices/${payment.invoice.id}`} className="hover:underline text-primary">
                          {payment.invoice.invoice_number}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="flex w-max items-center gap-1">
                        <CreditCard className="h-3 w-3" />
                        {payment.payment_method.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {payment.reference_number || "—"}
                    </TableCell>
                    <TableCell className="text-right font-medium text-emerald-600">
                      +₹{Number(payment.amount).toLocaleString()}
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
