import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format } from "date-fns";
import { IndianRupee, Percent, Calendar, User, FileText, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "Opportunity Details",
};

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.OPPORTUNITIES_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: opp, error } = await supabase
    .from("opportunities")
    .select(`
      *,
      contact:contacts(*),
      service:services(name),
      owner:profiles!opportunities_owner_id_fkey(full_name),
      requirements(*)
    `)
    .eq("id", id)
    .single();

  if (error || !opp) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{opp.title}</h1>
            <Badge variant="outline">{opp.display_id}</Badge>
            <Badge variant={
              opp.stage === 'WON' ? 'default' : 
              opp.stage === 'LOST' ? 'destructive' :
              'secondary'
            }>
              {opp.stage.replace(/_/g, " ")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Client: {opp.contact?.name} {opp.contact?.company && `(${opp.contact.company})`}
          </p>
        </div>
        <div className="flex gap-2">
          {hasPermission(user, PERMISSIONS.QUOTATIONS_CREATE) && (
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" />
              Create Quotation
            </Button>
          )}
          {hasPermission(user, PERMISSIONS.OPPORTUNITIES_WON_LOST) && opp.stage !== 'WON' && opp.stage !== 'LOST' && (
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Mark as Won
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* KPI Row */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">Estimated Value</p>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">
              {opp.estimated_value ? `₹${Number(opp.estimated_value).toLocaleString()}` : "—"}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">Probability</p>
              <Percent className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">
              {opp.probability ? `${opp.probability}%` : "—"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">Expected Close</p>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">
              {opp.expected_close_date ? format(new Date(opp.expected_close_date), "MMM d, yyyy") : "—"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">Owner</p>
              <User className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-lg font-bold mt-1 truncate">
              {opp.owner?.full_name || "Unassigned"}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Requirements section */}
      <Card>
        <CardHeader>
          <CardTitle>Requirements</CardTitle>
          <CardDescription>Detailed business and technical requirements for this deal</CardDescription>
        </CardHeader>
        <CardContent>
           {!opp.requirements || opp.requirements.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-6">
               <p className="text-sm text-muted-foreground">No detailed requirements added yet.</p>
               {hasPermission(user, PERMISSIONS.OPPORTUNITIES_EDIT) && (
                 <Button variant="outline" className="mt-4">Add Requirements</Button>
               )}
             </div>
           ) : (
             <div className="space-y-6">
               {opp.requirements.map((req: any) => (
                 <div key={req.id} className="border rounded-md p-4">
                   <h3 className="font-semibold text-lg">{req.title}</h3>
                   <div className="grid md:grid-cols-2 gap-4 mt-4">
                     {req.business_goals && (
                       <div>
                         <span className="text-sm text-muted-foreground">Business Goals</span>
                         <p className="text-sm mt-1 whitespace-pre-wrap">{req.business_goals}</p>
                       </div>
                     )}
                     {req.features && (
                       <div>
                         <span className="text-sm text-muted-foreground">Key Features</span>
                         <p className="text-sm mt-1 whitespace-pre-wrap">{req.features}</p>
                       </div>
                     )}
                   </div>
                 </div>
               ))}
             </div>
           )}
        </CardContent>
      </Card>
    </div>
  );
}
