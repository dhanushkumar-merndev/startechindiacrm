import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/permissions/constants";
import { hasPermission } from "@/lib/permissions";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save } from "lucide-react";

export const metadata = {
  title: "Application Settings",
};

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user || !hasPermission(user, PERMISSIONS.ADMIN_SETTINGS)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  
  const { data: settings } = await supabase
    .from("app_settings")
    .select("*");

  const companyInfo = settings?.find(s => s.key === 'company_info')?.value || { name: "Star Tech India", address: "", phone: "", email: "" };
  const slaConfig = settings?.find(s => s.key === 'sla_config')?.value || { warning_hours: 24, breach_hours: 48 };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Application Settings</h1>
        <p className="text-sm text-muted-foreground">
          Global configuration for the CRM.
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Company Details</CardTitle>
            <CardDescription>
              Used on PDF exports, quotations, and invoices.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input id="companyName" defaultValue={companyInfo.name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyPhone">Phone</Label>
                <Input id="companyPhone" defaultValue={companyInfo.phone} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyEmail">Email</Label>
                <Input id="companyEmail" defaultValue={companyInfo.email} type="email" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyAddress">Address</Label>
                <Input id="companyAddress" defaultValue={companyInfo.address} />
              </div>
            </div>
            <Button>
              <Save className="mr-2 h-4 w-4" /> Save Changes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SLA Configuration</CardTitle>
            <CardDescription>
              Set the response time expectations for sales follow-ups.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="slaWarning">Warning Threshold (Hours)</Label>
                <Input id="slaWarning" type="number" defaultValue={slaConfig.warning_hours} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slaBreach">Breach Threshold (Hours)</Label>
                <Input id="slaBreach" type="number" defaultValue={slaConfig.breach_hours} />
              </div>
            </div>
            <Button>
              <Save className="mr-2 h-4 w-4" /> Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
