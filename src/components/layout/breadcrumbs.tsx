"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import React from "react";

/**
 * Route-to-label mapping for breadcrumbs.
 */
const routeLabels: Record<string, string> = {
  dashboard: "Dashboard",
  leads: "Leads",
  "follow-ups": "Follow-Ups",
  meetings: "Meetings",
  opportunities: "Opportunities",
  quotations: "Quotations",
  pipeline: "Pipeline",
  clients: "Clients",
  projects: "Projects",
  tasks: "Tasks",
  milestones: "Milestones",
  accounts: "Accounts",
  invoices: "Invoices",
  payments: "Payments",
  outstanding: "Outstanding",
  reports: "Reports",
  admin: "Administration",
  users: "Users",
  teams: "Teams",
  roles: "Roles & Permissions",
  services: "Services",
  integrations: "Integrations",
  "audit-logs": "Audit Logs",
  settings: "Settings",
  new: "New",
  edit: "Edit",
};

function getLabel(segment: string): string {
  return (
    routeLabels[segment] ??
    segment.charAt(0).toUpperCase() + segment.slice(1)
  );
}

export function AppBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {segments.map((segment, index) => {
          const href = "/" + segments.slice(0, index + 1).join("/");
          const isLast = index === segments.length - 1;
          const label = getLabel(segment);

          return (
            <React.Fragment key={href}>
              {index > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={href} />}>
                    {label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
