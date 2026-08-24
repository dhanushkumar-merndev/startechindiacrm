import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Shield } from "lucide-react";

export const metadata = {
  title: "Roles & Permissions",
};

export default async function RolesPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.ADMIN_ROLES)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: roles } = await supabase
    .from("roles")
    .select(`
      id,
      code,
      name,
      description,
      permissions:role_permissions(
        permission:permissions(code, description)
      )
    `)
    .order("name");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Operational Roles</h1>
        <p className="text-sm text-muted-foreground">
          View system role bundles and their underlying permissions (defined in AGENTS.md §9).
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {!roles || roles.length === 0 ? (
          <p>No roles found.</p>
        ) : (
          roles.map((role: any) => (
            <Card key={role.id}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  {role.name}
                  <Shield className="h-4 w-4 text-muted-foreground" />
                </CardTitle>
                <CardDescription className="text-xs font-mono">{role.code}</CardDescription>
                <p className="text-sm pt-2">{role.description}</p>
              </CardHeader>
              <CardContent>
                <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3 tracking-wider">
                  Included Permissions ({role.permissions?.length || 0})
                </h4>
                <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-2">
                  {role.permissions?.map((p: any) => (
                    <Badge key={p.permission.code} variant="secondary" className="font-normal text-[10px]">
                      {p.permission.code}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
