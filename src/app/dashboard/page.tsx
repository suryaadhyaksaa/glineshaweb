import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckSquare,
  Megaphone,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { requireActiveMember } from "@/lib/auth/rbac";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Member Dashboard",
};

async function MemberDashboardContent() {
  const profile = await requireActiveMember("/dashboard");
  const supabase = await createClient();

  const [
    { data: myAssignments },
    { data: openTasks },
    { data: latestAnnouncements },
  ] = await Promise.all([
    supabase
      .from("meeting_assignments")
      .select(
        `
        role_type,
        meeting:meetings!meeting_assignments_meeting_id_fkey(id, title, meeting_date, start_time, status)
      `
      )
      .eq("member_id", profile.id)
      .order("assigned_at", { ascending: false })
      .limit(5),
    supabase
      .from("meeting_tasks")
      .select("id, title, due_date, priority, status")
      .eq("assignee_id", profile.id)
      .neq("status", "done")
      .order("due_date", { ascending: true, nullsFirst: false })
      .limit(4),
    supabase
      .from("announcements")
      .select("id, title, category, is_pinned, published_at")
      .eq("is_published", true)
      .order("is_pinned", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(3),
  ]);

  const formattedDuties = (myAssignments ?? [])
    .map((item) => {
      const m = Array.isArray(item.meeting) ? item.meeting[0] : item.meeting;
      if (!m) return null;
      return {
        roleType: item.role_type as "pjr" | "notulen",
        meetingId: m.id,
        title: m.title,
        meetingDate: m.meeting_date,
        startTime: m.start_time,
        status: m.status,
      };
    })
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
        <Badge className="rounded-md bg-[#263858] text-[#F4F6FA]">
          Portal Internal GLINESHA
        </Badge>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#B8BEC9]">
            Lengkapi data diri Anda agar langsung tampil di Struktur Organisasi &amp; masuk antrean Rotasi.
          </span>
          <Link
            href="/dashboard/profile"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#263858] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3F5281]"
          >
            Isi / Edit Profil Saya <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <h1 className="mt-3 font-heading text-2xl font-bold text-[#F4F6FA]">
          Halo, {profile.full_name}
        </h1>
        <p className="mt-1 text-sm text-[#B8BEC9]">
          Pantau jadwal rapat internal, giliran rotasi PJR & Notulensi, tugas
          tindak lanjut, serta pengumuman komunitas dari satu tempat.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Penugasan Rapat */}
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="inline-flex items-center gap-2 font-heading text-base font-bold text-[#F4F6FA]">
              <CalendarClock className="h-4 w-4 text-[#AAB8D5]" />
              Penugasan Rapat Anda
            </h2>
            <Link
              href="/dashboard/meetings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8D5]"
            >
              Semua Rapat <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {formattedDuties.length === 0 ? (
            <p className="mt-4 text-xs text-[#B8BEC9]">
              Anda belum memiliki penugasan PJR atau Notulensi saat ini.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {formattedDuties.map((duty) =>
                duty ? (
                  <div
                    key={`${duty.meetingId}-${duty.roleType}`}
                    className="flex items-center justify-between rounded-xl border border-[#29354B] bg-[#08090D] px-4 py-3 text-xs flex-wrap gap-2"
                  >
                    <div>
                      <p className="font-semibold text-[#F4F6FA]">{duty.title}</p>
                      <p className="text-[#B8BEC9]">
                        {duty.meetingDate} • {duty.startTime.slice(0, 5)} WIB
                      </p>
                    </div>
                    <Badge className="rounded-md bg-[#3F5281] uppercase text-white">
                      {duty.roleType}
                    </Badge>
                  </div>
                ) : null
              )}
            </div>
          )}
        </div>

        {/* Tugas Terbuka */}
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="inline-flex items-center gap-2 font-heading text-base font-bold text-[#F4F6FA]">
              <CheckSquare className="h-4 w-4 text-[#AAB8D5]" />
              Tugas Tindak Lanjut Aktif
            </h2>
            <Link
              href="/dashboard/tasks"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8D5]"
            >
              Kelola Tugas <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!openTasks || openTasks.length === 0 ? (
            <p className="mt-4 text-xs text-[#B8BEC9]">
              Tidak ada tugas tertunda. Semua tindak lanjut Anda beres.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {openTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between rounded-xl border border-[#29354B] bg-[#08090D] px-4 py-3 text-xs flex-wrap gap-2"
                >
                  <div>
                    <p className="font-semibold text-[#F4F6FA]">{task.title}</p>
                    <p className="text-[#B8BEC9]">
                      {task.due_date ? `Tenggat: ${task.due_date}` : "Tanpa tenggat"}
                    </p>
                  </div>
                  <Badge className="rounded-md bg-[#263858] capitalize text-[#F4F6FA]">
                    {task.status.replace("_", " ")}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pengumuman Terbaru */}
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="inline-flex items-center gap-2 font-heading text-base font-bold text-[#F4F6FA]">
              <Megaphone className="h-4 w-4 text-[#AAB8D5]" />
              Pengumuman Terbaru
            </h2>
            <Link
              href="/dashboard/announcements"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8D5]"
            >
              Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!latestAnnouncements || latestAnnouncements.length === 0 ? (
            <p className="mt-4 text-xs text-[#B8BEC9]">
              Belum ada pengumuman internal terbaru.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {latestAnnouncements.map((ann) => (
                <div
                  key={ann.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#29354B] bg-[#08090D] px-4 py-3 text-xs flex-wrap"
                >
                  <div>
                    <p className="font-semibold text-[#F4F6FA]">{ann.title}</p>
                    <p className="text-[#B8BEC9]">
                      {ann.published_at.slice(0, 10)}
                    </p>
                  </div>
                  {ann.is_pinned && (
                    <Badge className="rounded-md bg-[#263858] text-[10px] text-white">
                      Pinned
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Rotasi */}
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="inline-flex items-center gap-2 font-heading text-base font-bold text-[#F4F6FA]">
              <RefreshCw className="h-4 w-4 text-[#AAB8D5]" />
              Status Rotasi
            </h2>
            <Link
              href="/dashboard/rotation"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8D5]"
            >
              Lihat Antrean <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="mt-3 text-sm text-[#B8BEC9]">
            Status keikutsertaan rotasi Anda saat ini:{" "}
            <strong className="text-[#F4F6FA]">
              {profile.include_in_rotation ? "Aktif dalam Rotasi" : "Dikecualikan"}
            </strong>
            .
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#B8BEC9]">
            Setiap anggota aktif mendapat giliran PJR dan Notulensi secara adil
            dalam siklus acak independen tanpa pengulangan sebelum seluruh anggota
            mendapat giliran.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function MemberDashboardPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <MemberDashboardContent />
    </Suspense>
  );
}