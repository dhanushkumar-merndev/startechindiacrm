import { getSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Reports",
};

export default async function ReportsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports & Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Detailed business performance and team analytics.
        </p>
      </div>

      <div className="h-[400px] flex items-center justify-center border rounded-lg border-dashed">
        <div className="text-center">
          <h3 className="font-medium text-lg">Reports Module</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            Advanced custom reporting and data exports will be available here. 
            View the main dashboard for high-level ECharts metrics.
          </p>
        </div>
      </div>
    </div>
  );
}
