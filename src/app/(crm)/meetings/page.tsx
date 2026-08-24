import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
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
import { CalendarCheck, Users, Video } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Meetings",
};

export default async function MeetingsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.MEETINGS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: meetings, error } = await supabase
    .from("meetings")
    .select(`
      id,
      title,
      meeting_type,
      start_time,
      end_time,
      location,
      contact:contacts(name, company),
      lead:leads(id, display_id),
      opportunity:opportunities(id, display_id, title),
      organizer:profiles!meetings_organizer_id_fkey(full_name)
    `)
    .order("start_time", { ascending: true })
    .limit(100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Meetings</h1>
          <p className="text-sm text-muted-foreground">
            Schedule and manage client meetings and demos.
          </p>
        </div>
        {hasPermission(user, PERMISSIONS.MEETINGS_CREATE) && (
          <Button>
            <CalendarCheck className="mr-2 h-4 w-4" />
            New Meeting
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Meeting</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Related To</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!meetings || meetings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No meetings scheduled.
                  </TableCell>
                </TableRow>
              ) : (
                meetings.map((meeting: any) => {
                  return (
                    <TableRow key={meeting.id}>
                      <TableCell>
                        <div className="font-medium">{meeting.title}</div>
                        <Badge variant="outline" className="mt-1 text-[10px]">
                          {meeting.meeting_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{meeting.contact?.name}</span>
                        {meeting.contact?.company && (
                          <span className="text-xs text-muted-foreground block">{meeting.contact.company}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {meeting.lead ? (
                          <Link href={`/leads/${meeting.lead.id}`} className="text-sm hover:underline text-blue-600">
                            {meeting.lead.display_id}
                          </Link>
                        ) : meeting.opportunity ? (
                          <Link href={`/opportunities/${meeting.opportunity.id}`} className="text-sm hover:underline text-blue-600">
                            {meeting.opportunity.display_id}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="font-medium">{format(new Date(meeting.start_time), "MMM d, yyyy")}</div>
                        <div className="text-muted-foreground">
                          {format(new Date(meeting.start_time), "h:mm a")} - {format(new Date(meeting.end_time), "h:mm a")}
                        </div>
                      </TableCell>
                      <TableCell>
                        {meeting.location ? (
                          <div className="flex items-center gap-2 text-sm max-w-[200px] truncate">
                            {meeting.meeting_type === 'ONLINE' ? <Video className="h-3 w-3" /> : <Users className="h-3 w-3" />}
                            {meeting.location}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm">
                          Details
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
