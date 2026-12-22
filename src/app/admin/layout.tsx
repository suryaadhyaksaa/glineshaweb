import { Suspense } from "react";
import { io } from "next/cache";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: "dashboard" },
  { label: "Members", href: "/admin/members", icon: "members" },
  { label: "Meeting Schedule", href: "/admin/meetings", icon: "schedule" },
  { label: "Rotation Management", href: "/admin/rotation", icon: "rotation" },
  { label: "Meeting Minutes", href: "/admin/minutes", icon: "minutes" },
  { label: "Attendance", href: "/admin/attendance", icon: "attendance" },
  { label: "Tasks & Follow-up", href: "/admin/tasks", icon: "tasks" },
  { label: "Community History", href: "/admin/history", icon: "history" },
  { label: "Organization Structure", href: "/admin/structure", icon: "structure" },
  { label: "Services", href: "/admin/services", icon: "services" },
  { label: "Learning Programs", href: "/admin/learning", icon: "learning" },
  { label: "Achievements", href: "/admin/achievements", icon: "achievements" },
  { label: "Activities", href: "/admin/activities", icon: "activities" },
  { label: "Gallery", href: "/admin/gallery", icon: "gallery" },
  { label: "Announcements", href: "/admin/announcements", icon: "announcements" },
  { label: "Settings", href: "/admin/settings", icon: "settings" },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: "audit" },
];

async function AdminLayoutGuard({ children }: { children: React.ReactNode }) {
  await io();
  const profile = await requireAdmin("/admin");

  return (
    <DashboardShell
      areaLabel={profile.role === "super_admin" ? "Super Admin" : "Admin Console"}
      userEmail={`${profile.full_name} (${profile.role})`}
      navItems={ADMIN_NAV_ITEMS}
      switchHref="/dashboard"
      switchLabel="Kembali ke Member Portal"
    >
      {children}
    </DashboardShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#08090D] text-sm text-[#B8BEC9]">
          Memverifikasi hak akses Admin Console...
        </div>
      }
    >
      <AdminLayoutGuard>{children}</AdminLayoutGuard>
    </Suspense>
  );
}