import { Suspense } from "react";
import { io } from "next/cache";
import { isAdminRole, requireActiveMember } from "@/lib/auth/rbac";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";

const MEMBER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Ringkasan", href: "/dashboard", icon: "dashboard" },
  { label: "Profil Saya", href: "/dashboard/profile", icon: "members" },
  { label: "Jadwal Rapat", href: "/dashboard/meetings", icon: "schedule" },
  { label: "Rotasi Saya", href: "/dashboard/rotation", icon: "rotation" },
  { label: "Notulensi Internal", href: "/dashboard/minutes", icon: "minutes" },
  { label: "Absensi", href: "/dashboard/attendance", icon: "attendance" },
  { label: "Tugas Tindak Lanjut", href: "/dashboard/tasks", icon: "tasks" },
  { label: "Pengumuman", href: "/dashboard/announcements", icon: "announcements" },
];

async function MemberLayoutGuard({ children }: { children: React.ReactNode }) {
  await io();
  const profile = await requireActiveMember("/dashboard");
  const canOpenAdmin = isAdminRole(profile.role);

  return (
    <DashboardShell
      areaLabel="Member Portal"
      userEmail={`${profile.full_name} (${profile.role})`}
      navItems={MEMBER_NAV_ITEMS}
      switchHref={canOpenAdmin ? "/admin" : "/"}
      switchLabel={canOpenAdmin ? "Buka Admin Console" : "Lihat Website Publik"}
    >
      {children}
    </DashboardShell>
  );
}

export default function MemberDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#08090D] text-sm text-[#B8BEC9]">
          Memverifikasi sesi Member Portal...
        </div>
      }
    >
      <MemberLayoutGuard>{children}</MemberLayoutGuard>
    </Suspense>
  );
}