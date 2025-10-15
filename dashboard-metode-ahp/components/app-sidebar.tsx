"use client";

import * as React from "react";
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  GalleryVerticalEnd,
  Settings2,
  SquareTerminal,
  LayoutDashboard,
  Component,
  ListCheck,
  Ligature,
  Scale3DIcon,
  Scale,
  Trophy,
  Calculator,
} from "lucide-react";

import { NavMain } from "@/components/nav-main";
import { NavDashboard } from "@/components/nav-dashboard";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useThemeConfig } from "./active-theme";
import { cn } from "@/lib/utils";

// This is sample data.
const data = {
  teams: [
    {
      name: "Acme Inc",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: AudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: Command,
      plan: "Free",
    },
  ],
  navDashboard: [
    {
      title: "Dashboard",
      url: "/dashboard/",
      icon: LayoutDashboard,
    },
    {
      title: "Criteria",
      url: "/dashboard/ahp/criteria/",
      icon: ListCheck,
    },
    {
      title: "Perbandingan Kriteria",
      url: "/dashboard/ahp/pairwise-criteria/",
      icon: Scale,
    },
    {
      title: "Alternatif",
      url: "/dashboard/ahp/alternative/",
      icon: Ligature,
    },
    {
      title: "Perbandingan Alternatif",
      url: "/dashboard/ahp/pairwise-alternative",
      icon: Scale,
    },
    {
      title: "Proses Perhitungan",
      url: "/dashboard/ahp/hasil-proses",
      icon: Calculator,
    },
    {
      title: "Hasil Proses Perhitungan",
      url: "/dashboard/ahp/ranking",
      icon: Calculator,
    },
    // {
    //   title: "Hasil Perhitungan",
    //   url: "/dashboard/ahp/ranking",
    //   icon: Calculator,
    // },
    // {
    //   title: "Ranking",
    //   url: "/dashboard/ahp/ranking",
    //   icon: Trophy,
    // },
  ],
};

type AppSidebarProps = React.ComponentProps<typeof Sidebar>;

export function AppSidebar(props: AppSidebarProps) {
  // const { activeTheme } = useThemeConfig();
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavDashboard items={data.navDashboard} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
