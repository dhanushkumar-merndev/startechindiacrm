import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format } from "date-fns";
import { IndianRupee, Download, Send, CheckCircle2, History } from "lucide-react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata = {
  title: "Quotation Details",
};

export default async function QuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.QUOTATIONS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: qt, error } = await supabase
    .from("quotations")
    .select(`
      *,
      contact:contacts(*),
      opportunity:opportunities(id, display_id, title),
      versions:quotation_versions(
        *,
        items:quotation_items(*)
      ),
      created_by_user:profiles!quotations_created_by_fkey(full_name)
    `)
    .eq("id", id)
    .single();

  if (error || !qt) {
    notFound();
  }

  // Get current active version
  const activeVersion = qt.versions?.find((v: any) => v.version === qt.current_version);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{qt.quotation_number}</h1>
            <Badge variant="outline">v{qt.current_version}</Badge>
            <Badge variant={
              qt.status === 'ACCEPTED' ? 'default' : 
              qt.status === 'REJECTED' || qt.status === 'EXPIRED' ? 'destructive' :
              qt.status === 'SENT' ? 'secondary' : 'outline'
            }>
              {qt.status.replace("_", " ")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Client: <Link href={`/clients/${qt.contact_id}`} className="hover:underline">{qt.contact?.name}</Link>
            {qt.opportunity && (
              <> • Opportunity: <Link href={`/opportunities/${qt.opportunity_id}`} className="hover:underline">{qt.opportunity.title}</Link></>
            )}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            PDF
          </Button>
          {qt.status !== 'ACCEPTED' && hasPermission(user, PERMISSIONS.QUOTATIONS_EDIT) && (
            <>
              <Button variant="secondary">
                <Send className="mr-2 h-4 w-4" />
                Send
              </Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Accept
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <div className="md:col-span-3 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Line Items</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Rate</TableHead>
                    <TableHead className="text-right">Tax</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!activeVersion?.items || activeVersion.items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                        No items added to this quotation.
                      </TableCell>
                    </TableRow>
                  ) : (
                    activeVersion.items.sort((a: any, b: any) => a.sort_order - b.sort_order).map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.description}</TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">₹{Number(item.rate).toLocaleString()}</TableCell>
                        <TableCell className="text-right">{item.tax > 0 ? `₹${Number(item.tax).toLocaleString()}` : "—"}</TableCell>
                        <TableCell className="text-right font-medium">₹{Number(item.total).toLocaleString()}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              
              <div className="p-6 flex justify-end bg-muted/10 border-t">
                <div className="w-full max-w-sm space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{Number(activeVersion?.subtotal || 0).toLocaleString()}</span>
                  </div>
                  {activeVersion?.discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount</span>
                      <span>-₹{Number(activeVersion.discount).toLocaleString()}</span>
                    </div>
                  )}
                  {activeVersion?.tax > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax</span>
                      <span>₹{Number(activeVersion.tax).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg pt-3 border-t">
                    <span>Total</span>
                    <span>₹{Number(activeVersion?.total || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {(activeVersion?.terms || activeVersion?.notes) && (
            <div className="grid md:grid-cols-2 gap-6">
              {activeVersion.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">{activeVersion.notes}</p>
                  </CardContent>
                </Card>
              )}
              {activeVersion.terms && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Terms & Conditions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">{activeVersion.terms}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <div className="text-muted-foreground">Created By</div>
                <div className="font-medium">{qt.created_by_user?.full_name || "System"}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Created Date</div>
                <div className="font-medium">{format(new Date(qt.created_at), "MMM d, yyyy")}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Valid Until</div>
                <div className="font-medium">{qt.valid_until ? format(new Date(qt.valid_until), "MMM d, yyyy") : "No expiry"}</div>
              </div>
            </CardContent>
          </Card>
          
          {qt.versions && qt.versions.length > 1 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base">Version History</CardTitle>
                <History className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mt-2">
                  {qt.versions.sort((a: any, b: any) => b.version - a.version).map((v: any) => (
                    <div key={v.id} className="flex justify-between items-center text-sm border-b pb-2 last:border-0">
                      <div>
                        <span className="font-medium mr-2">v{v.version}</span>
                        {v.version === qt.current_version && (
                          <Badge variant="secondary" className="text-[10px]">Active</Badge>
                        )}
                      </div>
                      <span className="text-muted-foreground">
                        ₹{Number(v.total).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
