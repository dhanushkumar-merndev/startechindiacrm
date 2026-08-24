import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "New Quotation",
};

export default async function NewQuotationPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.QUOTATIONS_CREATE)) {
    redirect("/dashboard");
  }

  // Placeholder for the React Hook Form that handles line items array
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create Quotation</h1>
        <p className="text-sm text-muted-foreground">
          Prepare a new commercial estimate for a client.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quotation Details</CardTitle>
          <CardDescription>Select the opportunity and add line items.</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex flex-col items-center justify-center border-t">
          <p className="text-muted-foreground mb-4">
            Quotation builder form will be implemented with React Hook Form + Zod.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" disabled>Add Line Item</Button>
            <Button disabled>Save Draft</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
