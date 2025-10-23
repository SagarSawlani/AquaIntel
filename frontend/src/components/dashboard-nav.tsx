"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  useSidebar
} from "@/components/ui/sidebar";
import {
  LayoutGrid,
  Map,
  GitMerge,
  Fish,
  List,
  Dna,
  Database,
  Bot,
} from "lucide-react";

type NavItem = {
  href: string;
  icon: React.ElementType;
  label: string;
  tooltip: string;
};

type NavGroup = {
  title: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    title: "Analysis Tools",
    items: [
        {
            href: "/dashboard",
            icon: LayoutGrid,
            label: "Dashboard",
            tooltip: "Dashboard",
        },
        {
            href: "/dashboard/map",
            icon: Map,
            label: "Geospatial Map",
            tooltip: "Map",
        },
        {
            href: "/dashboard/correlation",
            icon: GitMerge,
            label: "Correlation AI",
            tooltip: "Correlation AI",
        },
        {
            href: "/dashboard/otolith-analysis",
            icon: Fish,
            label: "Otolith Analysis",
            tooltip: "Otolith Analysis",
        },
        {
            href: "/dashboard/chat",
            icon: Bot,
            label: "AI Assistant",
            tooltip: "AI Assistant",
        },
    ]
  },
  {
    title: "Data Management",
    items: [
        {
            href: "/dashboard/species",
            icon: List,
            label: "Species Hub",
            tooltip: "Species Hub",
        },
        {
            href: "/dashboard/edna",
            icon: Dna,
            label: "eDNA Portal",
            tooltip: "eDNA Portal",
        },
    {
      href: "/dashboard/occurrences",
      icon: List,
      label: "Occurrences",
      tooltip: "Occurrences",
    },
    {
      href: "/dashboard/datasets",
      icon: Database,
      label: "Datasets",
      tooltip: "Datasets",
    },
    ]
  }
];

export function DashboardNav() {
  const pathname = usePathname();
  const { state } = useSidebar(); // Get sidebar state

  return (
    <SidebarMenu>
      {navGroups.map((group) => (
        <SidebarGroup key={group.title}>
            {/* Hide group labels when sidebar is collapsed */}
            {state === "expanded" && (
              <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            )}
            {group.items.map((item) => (
                <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
  asChild
  isActive={pathname === item.href}
  tooltip={{ children: item.tooltip }}
  className={state === "collapsed" ? "justify-center" : "justify-start"}
>
  <Link href={item.href} className="flex items-center gap-2">
    <item.icon className="w-5 h-5" />
    {state === "expanded" && (
      <span>{item.label}</span>
    )}
  </Link>
</SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarGroup>
      ))}
    </SidebarMenu>
  );
}