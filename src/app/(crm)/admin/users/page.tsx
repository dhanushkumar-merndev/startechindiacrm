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
import { UserPlus, Settings2 } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "User Management",
};

export default async function UsersPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.ADMIN_USERS)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: users, error } = await supabase
    .from("profiles")
    .select(`
      id,
      full_name,
      email,
      department,
      account_type,
      is_active,
      created_at,
      roles:user_roles(
        role:roles(name, code)
      )
    `)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">User Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage staff accounts and operational roles.
          </p>
        </div>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Invite User
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Account Type</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!users || users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No users found.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <span className="font-semibold text-xs">{u.full_name?.charAt(0) || "U"}</span>
                        </div>
                        <div>
                          <p className="font-medium text-sm leading-none">{u.full_name}</p>
                          <p className="text-xs text-muted-foreground mt-1">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        u.account_type === 'OWNER' ? 'destructive' : 
                        u.account_type === 'ADMIN' ? 'default' : 'secondary'
                      }>
                        {u.account_type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {u.roles && u.roles.length > 0 ? (
                          u.roles.map((r: any) => (
                            <Badge key={r.role.code} variant="outline" className="text-[10px]">
                              {r.role.name}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">No roles assigned</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {u.department || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.is_active ? "outline" : "secondary"}>
                        {u.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon">
                        <Settings2 className="h-4 w-4" />
                        <span className="sr-only">Manage</span>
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
