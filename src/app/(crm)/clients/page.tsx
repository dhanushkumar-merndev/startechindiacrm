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
import { Building2, Plus, Mail, Phone, ExternalLink } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export const metadata = {
  title: "Clients",
};

export default async function ClientsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.CLIENTS_VIEW)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  // Contacts who have won opportunities or active projects are considered "Clients"
  // For now, we list all contacts that have related leads or opps
  const { data: contacts, error } = await supabase
    .from("contacts")
    .select(`
      id,
      name,
      company,
      email,
      phone,
      location,
      created_at
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clients & Contacts</h1>
          <p className="text-sm text-muted-foreground">
            Manage your customer database and contact history.
          </p>
        </div>
        {hasPermission(user, PERMISSIONS.CLIENTS_CREATE) && (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Contact
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name / Company</TableHead>
                <TableHead>Contact Info</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Added</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!contacts || contacts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No contacts found.
                  </TableCell>
                </TableRow>
              ) : (
                contacts.map((contact: any) => (
                  <TableRow key={contact.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <Link href={`/clients/${contact.id}`} className="font-medium hover:underline">
                          {contact.name}
                        </Link>
                        {contact.company && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Building2 className="h-3 w-3" />
                            {contact.company}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 text-sm">
                        {contact.email && (
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <Mail className="h-3.5 w-3.5" /> {contact.email}
                          </span>
                        )}
                        {contact.phone && (
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <Phone className="h-3.5 w-3.5" /> {contact.phone}
                          </span>
                        )}
                        {!contact.email && !contact.phone && (
                          <span className="text-muted-foreground italic">No contact info</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {contact.location || "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(contact.created_at), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" render={<Link href={`/clients/${contact.id}`} />}>
                        <ExternalLink className="h-4 w-4" />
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
