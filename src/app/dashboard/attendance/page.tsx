import { Suspense } from "react";
import { Calendar, ClipboardCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { requireActiveMember } from "@/lib/auth/rbac";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Rekap Absensi Saya",
};

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  present: { label: "Hadir", className: "bg-emerald-100 text-emerald-800" },
  late: { label: "Terlambat", className: "bg-amber-100 text-amber-800" },
  excused: { label: "Izin", className: "bg-[#263858] text-[#AAB8D5]" },
  absent: { label: "Tidak Hadir", className: "bg-red-100 text-red-700" },
};

async function MemberAttendanceContent() {
  const profile = await requireActiveMember("/dashboard/attendance");
  const supabase = await createClient();

  const { data } = await supabase
    .from("meeting_attendance")
    .select(
      `
      id, status, notes, recorded_at,
      meeting:meetings!meeting_attendance_meeting_id_fkey(id, meeting_code, title, meeting_date)
    `
    )
    .eq("member_id", profile.id)
    .order("recorded_at", { ascending: false });

  const records = (data ?? []).map((r) => {
    const m = Array.isArray(r.meeting) ? r.meeting[0] : r.meeting;
    return {
      id: r.id,
      status: r.status as string,
      notes: r.notes as string | null,
      meetingTitle: m?.title ?? "Rapat",
      meetingCode: m?.meeting_code ?? null,
      meetingDate: m?.meeting_date ?? r.recorded_at.slice(0, 10),
    };
  });

  const total = records.length;
  const presentCount = records.filter((r) => r.status === "present").length;
  const lateCount = records.filter((r) => r.status === "late").length;
  const excusedCount = records.filter((r) => r.status === "excused").length;
  const absentCount = records.filter((r) => r.status === "absent").length;
  const rate =
    total > 0 ? Math.round(((presentCount + lateCount) / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
          Rekap Absensi Saya
        </h1>
        <p className="mt-1 text-sm text-[#B8BEC9]">
          Riwayat kehadiran Anda pada seluruh rapat internal GLINESHA.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
          <p className="text-xs text-[#B8BEC9]">Persentase Kehadiran</p>
          <p className="mt-2 font-heading text-3xl font-bold text-[#F4F6FA]">
            {rate}%
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">Dari {total} rapat tercatat</p>
        </div>
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
          <p className="text-xs text-[#B8BEC9]">Hadir / Terlambat</p>
          <p className="mt-2 font-heading text-3xl font-bold text-emerald-700">
            {presentCount}{" "}
            <span className="text-base font-medium text-amber-700">
              (+{lateCount})
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
          <p className="text-xs text-[#B8BEC9]">Izin</p>
          <p className="mt-2 font-heading text-3xl font-bold text-[#AAB8D5]">
            {excusedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
          <p className="text-xs text-[#B8BEC9]">Tidak Hadir</p>
          <p className="mt-2 font-heading text-3xl font-bold text-red-600">
            {absentCount}
          </p>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center">
          <ClipboardCheck className="mx-auto h-9 w-9 text-[#A8B0BE]" />
          <p className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
            Belum Ada Catatan Absensi
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Riwayat kehadiran akan muncul otomatis setelah Admin menyimpan absensi
            rapat.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C]">
          <div className="divide-y divide-[#29354B]">
            {records.map((rec) => {
              const badge = STATUS_BADGE[rec.status] ?? STATUS_BADGE.present;
              return (
                <div
                  key={rec.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      {rec.meetingCode && (
                        <span className="font-mono text-xs font-semibold text-[#AAB8D5]">
                          {rec.meetingCode}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs text-[#B8BEC9]">
                        <Calendar className="h-3.5 w-3.5" />
                        {rec.meetingDate}
                      </span>
                    </div>
                    <p className="mt-1 font-heading text-sm font-bold text-[#F4F6FA]">
                      {rec.meetingTitle}
                    </p>
                    {rec.notes && (
                      <p className="mt-0.5 text-xs text-[#B8BEC9]">
                        Catatan: {rec.notes}
                      </p>
                    )}
                  </div>
                  <Badge className={`rounded-md text-xs ${badge.className}`}>
                    {badge.label}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MemberAttendancePage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <MemberAttendanceContent />
    </Suspense>
  );
}