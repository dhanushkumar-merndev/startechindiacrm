"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { AppBreadcrumbs } from "./breadcrumbs";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageHeaderProps {
  /** Optional right-side actions */
  actions?: React.ReactNode;
}

/**
 * Page header with sidebar trigger, breadcrumbs, and optional actions.
 * Per AGENTS.md §6 dashboard shell pattern.
 */
export function PageHeader({ actions }: PageHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 !h-4" />
      <AppBreadcrumbs />
      <div className="ml-auto flex items-center gap-2">
        {actions}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          <span className="sr-only">Notifications</span>
        </Button>
      </div>
    </header>
  );
}
