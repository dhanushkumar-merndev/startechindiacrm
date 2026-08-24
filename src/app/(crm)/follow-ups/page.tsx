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
import { CalendarCheck, PhoneCall, Mail, Users, CheckCircle2, FileText, IndianRupee } from "lucide-react";
import Link from "next/link";
import { format, isPast, isToday, isTomorrow } from "date-fns";

export const metadata = {
  title: "Follow-ups",
};

// Map follow-up type to icon
const TypeIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'CALL': return <PhoneCall className="h-4 w-4" />;
    case 'EMAIL': return <Mail className="h-4 w-4" />;
    case 'MEETING': return <Users className="h-4 w-4" />;
    case 'DEMO': return <CalendarCheck className="h-4 w-4" />;
    case 'DOCUMENT': return <FileText className="h-4 w-4" />;
    case 'PAYMENT': return <IndianRupee className="h-4 w-4" />;
    default: return <CalendarCheck className="h-4 w-4" />;
  }
};

export default async function FollowUpsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.FOLLOW_UPS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: followUps, error } = await supabase
    .from("follow_ups")
    .select(`
      id,
      type,
      status,
      due_date,
      notes,
      contact:contacts(name, company),
      lead:leads(id, display_id),
      opportunity:opportunities(id, display_id, title),
      assigned_to_user:profiles!follow_ups_assigned_to_fkey(full_name)
    `)
    .order("due_date", { ascending: true })
    .limit(100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Follow-ups</h1>
          <p className="text-sm text-muted-foreground">
            Track and manage your scheduled tasks and communications.
          </p>
        </div>
        {hasPermission(user, PERMISSIONS.FOLLOW_UPS_CREATE) && (
          <Button>
            <CalendarCheck className="mr-2 h-4 w-4" />
            Schedule Follow-up
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Related To</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!followUps || followUps.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No follow-ups scheduled.
                  </TableCell>
                </TableRow>
              ) : (
                followUps.map((item: any) => {
                  const date = new Date(item.due_date);
                  let dateColor = "text-muted-foreground";
                  if (item.status === 'SCHEDULED' || item.status === 'DUE') {
                    if (isPast(date) && !isToday(date)) dateColor = "text-destructive font-medium";
                    else if (isToday(date)) dateColor = "text-amber-600 font-medium";
                    else if (isTomorrow(date)) dateColor = "text-emerald-600";
                  }

                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <TypeIcon type={item.type} />
                          <span className="font-medium">{item.type}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{item.contact?.name}</span>
                        {item.contact?.company && (
                          <span className="text-xs text-muted-foreground block">{item.contact.company}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {item.lead ? (
                          <Link href={`/leads/${item.lead.id}`} className="text-sm hover:underline text-blue-600">
                            {item.lead.display_id}
                          </Link>
                        ) : item.opportunity ? (
                          <Link href={`/opportunities/${item.opportunity.id}`} className="text-sm hover:underline text-blue-600">
                            {item.opportunity.display_id}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell className={dateColor}>
                        {format(date, "MMM d, h:mm a")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          item.status === 'COMPLETED' ? 'default' : 
                          item.status === 'MISSED' || item.status === 'CANCELLED' ? 'destructive' :
                          'outline'
                        }>
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {item.status !== 'COMPLETED' && item.status !== 'CANCELLED' && (
                          <Button variant="ghost" size="sm">
                            <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-600" />
                            Complete
                          </Button>
                        )}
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
