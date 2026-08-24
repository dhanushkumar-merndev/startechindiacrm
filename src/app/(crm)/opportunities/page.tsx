import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Target, FileText } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const metadata = {
  title: "Opportunities",
};

export default async function OpportunitiesPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.OPPORTUNITIES_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: opportunities, error } = await supabase
    .from("opportunities")
    .select(`
      id,
      display_id,
      title,
      stage,
      estimated_value,
      expected_close_date,
      contact:contacts(name, company),
      owner:profiles!opportunities_owner_id_fkey(full_name)
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Opportunities</h1>
          <p className="text-sm text-muted-foreground">
            Manage your sales pipeline, deals, and conversions.
          </p>
        </div>
        {hasPermission(user, PERMISSIONS.OPPORTUNITIES_CREATE) && (
          <Button>
            <Target className="mr-2 h-4 w-4" />
            New Opportunity
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Opportunity ID</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Value (INR)</TableHead>
                <TableHead>Expected Close</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!opportunities || opportunities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No opportunities found.
                  </TableCell>
                </TableRow>
              ) : (
                opportunities.map((opp: any) => (
                  <TableRow key={opp.id}>
                    <TableCell className="font-medium">
                      <Link href={`/opportunities/${opp.id}`} className="hover:underline">
                        {opp.display_id}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {opp.title}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{opp.contact?.name || "Unknown"}</span>
                        {opp.contact?.company && (
                          <span className="text-xs text-muted-foreground">{opp.contact.company}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        opp.stage === 'WON' ? 'default' : 
                        opp.stage === 'LOST' ? 'destructive' :
                        'secondary'
                      }>
                        {opp.stage.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {opp.estimated_value ? `₹${Number(opp.estimated_value).toLocaleString()}` : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {opp.expected_close_date ? format(new Date(opp.expected_close_date), "MMM d, yyyy") : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" render={<Link href={`/opportunities/${opp.id}`} />}>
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
