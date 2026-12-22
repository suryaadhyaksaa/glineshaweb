import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Admin Overview",
};

async function AdminOverviewContent() {
  const profile = await requireAdmin("/admin");
  const supabase = await createClient();

  const [
    { count: activeMembersCount },
    { count: rotationMembersCount },
    { count: scheduledMeetingsCount },
    { data: activeCycles },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true)
      .eq("include_in_rotation", true),
    supabase
      .from("meetings")
      .select("id", { count: "exact", head: true })
      .in("status", ["scheduled", "ongoing"]),
    supabase
      .from("rotation_cycles")
      .select("role_type, cycle_number")
      .eq("is_active", true),
  ]);

  const pjrNum =
    activeCycles?.find((c) => c.role_type === "pjr")?.cycle_number ?? 0;
  const notulenNum =
    activeCycles?.find((c) => c.role_type === "notulen")?.cycle_number ?? 0;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#29354B] bg-[#263858] p-6 text-white">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#A8B6DB]">
          <ShieldCheck className="h-4 w-4" />
          {profile.role === "super_admin" ? "Super Admin Console" : "Admin Console"}
        </div>
        <h1 className="mt-2 font-heading text-2xl font-bold">
          Selamat datang, {profile.full_name}
        </h1>
        <p className="mt-1 text-sm text-[#A8B0BE]">
          Kelola 9 anggota inti, jadwal rapat, serta mesin rotasi otomatis PJR &
          Notulensi GLINESHA.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
          <div className="flex items-center justify-between text-xs text-[#B8BEC9] flex-wrap gap-2">
            <span>Anggota Aktif</span>
            <Users className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#F4F6FA]">
            {activeMembersCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            {rotationMembersCount ?? 0} peserta rotasi
          </p>
        </div>

        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
          <div className="flex items-center justify-between text-xs text-[#B8BEC9] flex-wrap gap-2">
            <span>Rapat Terjadwal</span>
            <Calendar className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#F4F6FA]">
            {scheduledMeetingsCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">Status scheduled / ongoing</p>
        </div>

        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
          <div className="flex items-center justify-between text-xs text-[#B8BEC9] flex-wrap gap-2">
            <span>Siklus PJR Aktif</span>
            <RefreshCw className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#F4F6FA]">
            {pjrNum > 0 ? `#${pjrNum}` : "—"}
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">Penanggung Jawab Rapat</p>
        </div>

        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
          <div className="flex items-center justify-between text-xs text-[#B8BEC9] flex-wrap gap-2">
            <span>Siklus Notulensi Aktif</span>
            <RefreshCw className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#F4F6FA]">
            {notulenNum > 0 ? `#${notulenNum}` : "—"}
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">Penanggung Jawab Notulensi</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link
          href="/admin/members"
          className="group rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 transition-colors hover:border-[#3F5281]"
        >
          <h2 className="font-heading text-base font-bold text-[#F4F6FA]">
            Kelola 9 Anggota
          </h2>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Tambah akun anggota baru, atur nomor anggota, peran, dan status rotasi.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8D5]">
            Buka Members <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/admin/meetings"
          className="group rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 transition-colors hover:border-[#3F5281]"
        >
          <h2 className="font-heading text-base font-bold text-[#F4F6FA]">
            Jadwalkan Rapat
          </h2>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Buat rapat dengan penugasan otomatis PJR & Notulensi atau override manual.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8D5]">
            Buka Meeting Schedule <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/admin/rotation"
          className="group rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 transition-colors hover:border-[#3F5281]"
        >
          <h2 className="font-heading text-base font-bold text-[#F4F6FA]">
            Manajemen Rotasi
          </h2>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Pantau antrean acak siklus PJR & Notulensi, lewati giliran, atau acak siklus baru.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8D5]">
            Buka Rotation Management <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminOverviewContent />
    </Suspense>
  );
}