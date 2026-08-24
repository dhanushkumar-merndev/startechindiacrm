"use client";

import {
  LayoutDashboard,
  Users,
  UserPlus,
  CalendarCheck,
  Handshake,
  FileText,
  FolderKanban,
  ListTodo,
  Milestone,
  Receipt,
  CreditCard,
  AlertCircle,
  BarChart3,
  Settings,
  Shield,
  Plug,
  ScrollText,
  Briefcase,
  Phone,
  Target,
  ChevronRight,
  Building2,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

/**
 * Navigation structure per AGENTS.md §89.
 *
 * In production, items are filtered based on the user's permissions.
 * Frontend hiding is UX only — authorization is server-side (§18).
 */
const navGroups = [
  {
    label: null,
    items: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "CRM",
    items: [
      {
        title: "Leads",
        url: "/leads",
        icon: UserPlus,
      },
      {
        title: "Follow-Ups",
        url: "/follow-ups",
        icon: Phone,
      },
      {
        title: "Meetings",
        url: "/meetings",
        icon: CalendarCheck,
      },
      {
        title: "Opportunities",
        url: "/opportunities",
        icon: Target,
      },
    ],
  },
  {
    label: "Sales",
    items: [
      {
        title: "Quotations",
        url: "/quotations",
        icon: FileText,
      },
      {
        title: "Pipeline",
        url: "/pipeline",
        icon: Handshake,
      },
    ],
  },
  {
    label: null,
    items: [
      {
        title: "Clients",
        url: "/clients",
        icon: Building2,
      },
    ],
  },
  {
    label: "Projects",
    items: [
      {
        title: "All Projects",
        url: "/projects",
        icon: FolderKanban,
      },
      {
        title: "Tasks",
        url: "/tasks",
        icon: ListTodo,
      },
      {
        title: "Milestones",
        url: "/milestones",
        icon: Milestone,
      },
    ],
  },
  {
    label: "Accounts",
    items: [
      {
        title: "Invoices",
        url: "/accounts/invoices",
        icon: Receipt,
      },
      {
        title: "Payments",
        url: "/accounts/payments",
        icon: CreditCard,
      },
      {
        title: "Outstanding",
        url: "/accounts/outstanding",
        icon: AlertCircle,
      },
    ],
  },
  {
    label: null,
    items: [
      {
        title: "Reports",
        url: "/reports",
        icon: BarChart3,
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        title: "Users",
        url: "/admin/users",
        icon: Users,
      },
      {
        title: "Teams",
        url: "/admin/teams",
        icon: Briefcase,
      },
      {
        title: "Roles & Permissions",
        url: "/admin/roles",
        icon: Shield,
      },
      {
        title: "Services",
        url: "/admin/services",
        icon: Settings,
      },
      {
        title: "Integrations",
        url: "/admin/integrations",
        icon: Plug,
      },
      {
        title: "Audit Logs",
        url: "/admin/audit-logs",
        icon: ScrollText,
      },
      {
        title: "Settings",
        url: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Star Tech India CRM"
              render={<Link href="/dashboard" />}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Building2 className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Star Tech India</span>
                <span className="truncate text-xs text-muted-foreground">
                  CRM
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {navGroups.map((group, groupIndex) => {
          // Groups without labels and with a single item render directly
          if (!group.label && group.items.length === 1) {
            const item = group.items[0];
            const isActive = pathname === item.url;
            return (
              <SidebarGroup key={groupIndex}>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={isActive}
                        tooltip={item.title}
                        render={<Link href={item.url} />}
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            );
          }

          // Groups with labels use collapsible sections
          const isGroupActive = group.items.some(
            (item) =>
              pathname === item.url || pathname.startsWith(item.url + "/")
          );

          return (
            <Collapsible
              key={groupIndex}
              defaultOpen={isGroupActive || groupIndex < 3}
              className="group/collapsible"
            >
              <SidebarGroup>
                <SidebarGroupLabel
                  render={
                    <CollapsibleTrigger className="flex w-full items-center" />
                  }
                >
                  {group.label}
                  <ChevronRight className="ml-auto size-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
                </SidebarGroupLabel>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {group.items.map((item) => {
                        const isActive =
                          pathname === item.url ||
                          pathname.startsWith(item.url + "/");
                        return (
                          <SidebarMenuItem key={item.url}>
                            <SidebarMenuButton
                              isActive={isActive}
                              tooltip={item.title}
                              render={<Link href={item.url} />}
                            >
                              <item.icon />
                              <span>{item.title}</span>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          );
        })}
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
