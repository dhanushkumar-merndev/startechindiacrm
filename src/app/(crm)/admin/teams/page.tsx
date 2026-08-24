import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, Users2 } from "lucide-react";

export const metadata = {
  title: "Teams",
};

export default async function TeamsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.ADMIN_TEAMS)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: teams } = await supabase
    .from("teams")
    .select(`
      id,
      name,
      description,
      leader:profiles!teams_leader_id_fkey(full_name),
      members:team_members(
        profile:profiles(full_name, account_type)
      )
    `)
    .order("name");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Teams</h1>
          <p className="text-sm text-muted-foreground">
            Manage organizational groups and leadership.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Team
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {!teams || teams.length === 0 ? (
          <p className="text-muted-foreground">No teams created.</p>
        ) : (
          teams.map((team: any) => (
            <Card key={team.id}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between">
                  {team.name}
                  <Users2 className="h-4 w-4 text-muted-foreground" />
                </CardTitle>
                <CardDescription>{team.description || "No description"}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm space-y-4">
                  <div>
                    <span className="text-muted-foreground block mb-1">Team Leader</span>
                    <span className="font-medium">{team.leader?.full_name || "Unassigned"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block mb-2">
                      Members ({team.members?.length || 0})
                    </span>
                    <div className="space-y-2">
                      {team.members?.slice(0, 5).map((m: any, i: number) => (
                        <div key={i} className="flex justify-between items-center text-xs">
                          <span>{m.profile.full_name}</span>
                          <Badge variant="secondary" className="text-[9px]">
                            {m.profile.account_type}
                          </Badge>
                        </div>
                      ))}
                      {team.members && team.members.length > 5 && (
                        <div className="text-xs text-muted-foreground italic">
                          + {team.members.length - 5} more
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
