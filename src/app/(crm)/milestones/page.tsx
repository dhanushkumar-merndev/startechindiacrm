import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Milestones",
};

export default function MilestonesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Milestones</h1>
        <p className="text-sm text-muted-foreground">
          Coming soon — this module will be built in a subsequent phase.
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-sm text-muted-foreground">No data to display yet</p>
        </CardContent>
      </Card>
    </div>
  );
}
