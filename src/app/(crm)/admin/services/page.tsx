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
import { Plus, Settings2 } from "lucide-react";

export const metadata = {
  title: "Services",
};

export default async function ServicesPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.ADMIN_SERVICES)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: services } = await supabase
    .from("services")
    .select("*")
    .order("name");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Services & Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage the offerings sold and delivered by the company.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Service
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!services || services.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No services configured.
                  </TableCell>
                </TableRow>
              ) : (
                services.map((s: any) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm max-w-md truncate">
                      {s.description || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={s.is_active ? "outline" : "secondary"}>
                        {s.is_active ? "Active" : "Inactive"}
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
