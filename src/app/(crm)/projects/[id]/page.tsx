import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format } from "date-fns";
import { 
  CalendarClock, Users, FileText, CheckSquare, 
  ChevronRight, AlignLeft, AlertCircle 
} from "lucide-react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

export const metadata = {
  title: "Project Dashboard",
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.PROJECTS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: prj, error } = await supabase
    .from("projects")
    .select(`
      *,
      contact:contacts(name, company),
      manager:profiles!projects_manager_id_fkey(full_name),
      members:project_members(
        role,
        profile:profiles(full_name, email)
      ),
      tasks:project_tasks(id, title, status, priority, due_date, assigned_to, profiles(full_name))
    `)
    .eq("id", id)
    .single();

  if (error || !prj) {
    notFound();
  }

  // Calculate project progress based on tasks (§54)
  const totalTasks = prj.tasks?.length || 0;
  const completedTasks = prj.tasks?.filter((t: any) => t.status === 'DONE').length || 0;
  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{prj.name}</h1>
            <Badge variant="outline">{prj.display_id}</Badge>
            <Badge variant={
              prj.status === 'DELIVERED' || prj.status === 'CLOSED' ? 'default' : 
              prj.status === 'BLOCKED' ? 'destructive' :
              'secondary'
            }>
              {prj.status.replace(/_/g, " ")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Client: <Link href={`/clients/${prj.contact_id}`} className="hover:underline text-primary">{prj.contact?.name}</Link>
          </p>
        </div>
        
        <div className="flex gap-2">
          {hasPermission(user, PERMISSIONS.PROJECTS_EDIT) && (
            <Button variant="outline">
              Update Status
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Main Content Area */}
        <div className="md:col-span-3 space-y-6">
          
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="tasks">Tasks ({totalTasks})</TabsTrigger>
              <TabsTrigger value="team">Team ({prj.members?.length || 0})</TabsTrigger>
              <TabsTrigger value="files">Files</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Project Description</CardTitle>
                </CardHeader>
                <CardContent>
                  {prj.description ? (
                    <p className="text-sm whitespace-pre-wrap">{prj.description}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No description provided.</p>
                  )}
                </CardContent>
              </Card>

              {/* Quick Tasks View */}
              <Card>
                <CardHeader className="flex flex-row justify-between items-center pb-2">
                  <CardTitle>Recent Tasks</CardTitle>
                  <Button variant="ghost" size="sm" render={<Link href={`/projects/${prj.id}?tab=tasks`} />}>
                    View All
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mt-4">
                    {!prj.tasks || prj.tasks.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No tasks assigned yet.</p>
                    ) : (
                      prj.tasks.slice(0, 5).map((task: any) => (
                        <div key={task.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                          <div className="flex items-center gap-3">
                            <CheckSquare className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-sm font-medium leading-none">{task.title}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {task.profiles?.full_name || "Unassigned"}
                              </p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-[10px]">
                            {task.status.replace(/_/g, " ")}
                          </Badge>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="tasks" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Project Tasks</CardTitle>
                    <CardDescription>Manage execution and deliverables.</CardDescription>
                  </div>
                  {hasPermission(user, PERMISSIONS.PROJECTS_EDIT) && (
                    <Button size="sm">Add Task</Button>
                  )}
                </CardHeader>
                <CardContent>
                  {/* Task list implementation */}
                  <p className="text-sm text-muted-foreground">Full task management board goes here.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="team" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Project Team</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {prj.members?.map((member: any, i: number) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                            <span className="font-semibold text-xs">{member.profile?.full_name?.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium">{member.profile?.full_name}</p>
                            <p className="text-xs text-muted-foreground">{member.profile?.email}</p>
                          </div>
                        </div>
                        <Badge variant="secondary">{member.role}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="files" className="mt-6">
              <Card>
                <CardContent className="py-10 flex flex-col items-center justify-center text-center">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
                    <FileText className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="font-medium text-lg">No files uploaded</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mt-1">
                    Upload requirements documents, design assets, and deliverables here.
                  </p>
                  <Button variant="outline" className="mt-4">Upload File</Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Completion</span>
                  <span className="font-medium">{progressPercentage}%</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
                <p className="text-xs text-muted-foreground pt-2">
                  {completedTasks} of {totalTasks} tasks completed
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <div className="text-muted-foreground mb-1 flex items-center gap-2">
                  <Users className="h-4 w-4" /> Manager
                </div>
                <div className="font-medium">{prj.manager?.full_name || "Unassigned"}</div>
              </div>
              <div className="pt-2 border-t">
                <div className="text-muted-foreground mb-1 flex items-center gap-2">
                  <CalendarClock className="h-4 w-4" /> Start Date
                </div>
                <div className="font-medium">
                  {prj.start_date ? format(new Date(prj.start_date), "MMM d, yyyy") : "Not started"}
                </div>
              </div>
              <div className="pt-2 border-t">
                <div className="text-muted-foreground mb-1 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" /> Target End
                </div>
                <div className="font-medium">
                  {prj.target_end_date ? format(new Date(prj.target_end_date), "MMM d, yyyy") : "Not set"}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
