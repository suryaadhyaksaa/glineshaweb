"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  FileText,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Network,
  RefreshCw,
  ScrollText,
  Settings,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/public/brand-logo";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/(auth)/login/actions";

export type DashboardIconName =
  | "dashboard"
  | "members"
  | "schedule"
  | "rotation"
  | "minutes"
  | "attendance"
  | "tasks"
  | "history"
  | "structure"
  | "services"
  | "learning"
  | "achievements"
  | "activities"
  | "gallery"
  | "announcements"
  | "settings"
  | "audit";

const ICON_MAP: Record<DashboardIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  members: Users,
  schedule: Calendar,
  rotation: RefreshCw,
  minutes: FileText,
  attendance: ClipboardCheck,
  tasks: CheckSquare,
  history: History,
  structure: Network,
  services: Briefcase,
  learning: BookOpen,
  achievements: Award,
  activities: Activity,
  gallery: ImageIcon,
  announcements: Megaphone,
  settings: Settings,
  audit: ScrollText,
};

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: DashboardIconName;
}

interface DashboardShellProps {
  areaLabel: string;
  userEmail: string;
  navItems: DashboardNavItem[];
  switchHref: string;
  switchLabel: string;
  children: React.ReactNode;
}

export function DashboardShell({
  areaLabel,
  userEmail,
  navItems,
  switchHref,
  switchLabel,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderNavLinks = () => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {navItems.map((item) => {
        const Icon = ICON_MAP[item.icon];
        const isActive =
          item.href === "/admin" || item.href === "/dashboard"
            ? pathname === item.href
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-[#263858] text-white"
                : "text-[#B8BEC9] hover:bg-[#08090D] hover:text-[#F4F6FA]"
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                isActive ? "text-[#E6ECF8]" : "text-[#B8BEC9]"
              )}
            />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#08090D]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col border-r border-border bg-[#151D2C] lg:flex">
        <div className="flex min-h-16 py-2 items-center justify-between border-b border-border px-5 flex-wrap gap-2">
          <Link href="/" className="group focus:outline-none">
            <BrandLogo size="sm" subtitle={areaLabel} />
          </Link>
        </div>

        {renderNavLinks()}

        <div className="border-t border-border p-3">
          <Link
            href={switchHref}
            className="mb-2 block rounded-xl border border-border bg-[#08090D] px-3 py-2 text-center text-xs font-medium text-[#F4F6FA] transition-colors hover:bg-[#263858]"
          >
            {switchLabel}
          </Link>
          <form action={logoutAction}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 rounded-xl text-xs text-[#B8BEC9] hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </Button>
          </form>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black/35 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-[#151D2C] shadow-xl lg:hidden"
            >
              <div className="flex min-h-16 py-2 items-center justify-between border-b border-border px-5 flex-wrap gap-2">
                <BrandLogo size="sm" subtitle={areaLabel} />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Tutup navigasi"
                  className="rounded-lg p-1.5 text-[#B8BEC9] hover:bg-[#08090D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderNavLinks()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 py-2 items-center justify-between border-b border-border bg-[#151D2C] px-4 backdrop-blur-md sm:px-6 lg:px-8 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka navigasi"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-[#151D2C] text-[#F4F6FA] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-heading text-sm font-semibold text-[#F4F6FA]">
              {areaLabel}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Notifikasi"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-[#08090D] text-[#B8BEC9] transition-colors hover:text-[#F4F6FA]"
            >
              <Bell className="h-4 w-4" />
            </button>
            <div className="hidden items-center gap-2 rounded-full border border-border bg-[#08090D] py-1 pl-2 pr-3 sm:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#263858] text-[11px] font-semibold text-[#F4F6FA]">
                {userEmail.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[180px] truncate text-xs font-medium text-[#F4F6FA]">
                {userEmail}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}