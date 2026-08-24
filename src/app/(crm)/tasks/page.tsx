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
import { CheckSquare, Briefcase, Calendar, ChevronRight } from "lucide-react";
import Link from "next/link";
import { format, isPast, isToday, isTomorrow } from "date-fns";

export const metadata = {
  title: "My Tasks",
};

export default async function TasksPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.PROJECTS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  // Get tasks assigned to the current user that are not DONE or CANCELLED
  const { data: tasks, error } = await supabase
    .from("project_tasks")
    .select(`
      id,
      title,
      status,
      priority,
      due_date,
      project:projects(id, name, display_id)
    `)
    .eq("assigned_to", user.id)
    .not("status", "in", '("DONE","CANCELLED")')
    .order("due_date", { ascending: true, nullsFirst: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Tasks</h1>
        <p className="text-sm text-muted-foreground">
          Your assigned execution deliverables across all active projects.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <div className="md:col-span-3">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!tasks || tasks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-32 text-center">
                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                          <CheckSquare className="h-8 w-8 mb-2 opacity-50" />
                          <p>You have no active tasks assigned to you.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    tasks.map((task: any) => {
                      let dateColor = "text-muted-foreground";
                      if (task.due_date) {
                        const date = new Date(task.due_date);
                        if (isPast(date) && !isToday(date)) dateColor = "text-destructive font-medium";
                        else if (isToday(date)) dateColor = "text-amber-600 font-medium";
                        else if (isTomorrow(date)) dateColor = "text-emerald-600";
                      }

                      return (
                        <TableRow key={task.id}>
                          <TableCell className="font-medium">
                            {task.title}
                          </TableCell>
                          <TableCell>
                            {task.project && (
                              <Link href={`/projects/${task.project.id}`} className="hover:underline flex flex-col">
                                <span className="font-medium text-sm">{task.project.name}</span>
                                <span className="text-xs text-muted-foreground">{task.project.display_id}</span>
                              </Link>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={task.priority === 'HIGH' || task.priority === 'CRITICAL' ? 'destructive' : 'outline'}>
                              {task.priority}
                            </Badge>
                          </TableCell>
                          <TableCell className={`text-sm ${dateColor}`}>
                            {task.due_date ? format(new Date(task.due_date), "MMM d, yyyy") : "No due date"}
                          </TableCell>
                          <TableCell>
                            <Badge variant={task.status === 'BLOCKED' ? 'destructive' : 'secondary'}>
                              {task.status.replace(/_/g, " ")}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm">
                              Update <ChevronRight className="ml-1 h-4 w-4" />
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

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Task Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{tasks?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Active tasks assigned to you</p>
              
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-amber-500"></div> In Progress
                  </span>
                  <span>{tasks?.filter((t: any) => t.status === 'IN_PROGRESS').length || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-destructive"></div> Blocked
                  </span>
                  <span>{tasks?.filter((t: any) => t.status === 'BLOCKED').length || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div> In Review
                  </span>
                  <span>{tasks?.filter((t: any) => t.status === 'REVIEW').length || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
