"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Save,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveAttendanceBatchAction } from "@/app/admin/attendance/actions";

export type AttendanceStatus = "present" | "late" | "excused" | "absent";

export interface AttendanceMeetingOption {
  id: string;
  meeting_code: string | null;
  title: string;
  meeting_date: string;
  status: string;
}

export interface AttendanceMemberOption {
  id: string;
  full_name: string;
  member_number: number | null;
}

export interface ExistingAttendanceRecord {
  meeting_id: string;
  member_id: string;
  status: AttendanceStatus;
  notes: string | null;
}

interface AttendanceManagerProps {
  meetings: AttendanceMeetingOption[];
  members: AttendanceMemberOption[];
  records: ExistingAttendanceRecord[];
}

const STATUS_LABELS: Record<AttendanceStatus, string> = {
  present: "Hadir",
  late: "Terlambat",
  excused: "Izin",
  absent: "Tidak Hadir",
};

export function AttendanceManager({
  meetings,
  members,
  records,
}: AttendanceManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedMeetingId, setSelectedMeetingId] = useState<string>(
    meetings[0]?.id ?? ""
  );

  // Build map: meetingId -> memberId -> { status, notes }
  const initialMap = useMemo(() => {
    const map: Record<
      string,
      Record<string, { status: AttendanceStatus; notes: string }>
    > = {};

    for (const meeting of meetings) {
      map[meeting.id] = {};
      for (const member of members) {
        const found = records.find(
          (r) => r.meeting_id === meeting.id && r.member_id === member.id
        );
        map[meeting.id][member.id] = {
          status: found?.status ?? "present",
          notes: found?.notes ?? "",
        };
      }
    }
    return map;
  }, [meetings, members, records]);

  const [drafts, setDrafts] = useState(initialMap);

  const currentDraft = drafts[selectedMeetingId] ?? {};

  const updateMemberRow = (
    memberId: string,
    patch: Partial<{ status: AttendanceStatus; notes: string }>
  ) => {
    if (!selectedMeetingId) return;
    setDrafts((prev) => ({
      ...prev,
      [selectedMeetingId]: {
        ...(prev[selectedMeetingId] ?? {}),
        [memberId]: {
          status: prev[selectedMeetingId]?.[memberId]?.status ?? "present",
          notes: prev[selectedMeetingId]?.[memberId]?.notes ?? "",
          ...patch,
        },
      },
    }));
  };

  const markAllPresent = () => {
    if (!selectedMeetingId) return;
    const next: Record<string, { status: AttendanceStatus; notes: string }> = {};
    for (const m of members) {
      next[m.id] = {
        status: "present",
        notes: currentDraft[m.id]?.notes ?? "",
      };
    }
    setDrafts((prev) => ({ ...prev, [selectedMeetingId]: next }));
  };

  const handleSave = () => {
    if (!selectedMeetingId) return;
    const payload = members.map((m) => ({
      memberId: m.id,
      status: currentDraft[m.id]?.status ?? "present",
      notes: currentDraft[m.id]?.notes ?? "",
    }));

    startTransition(async () => {
      const res = await saveAttendanceBatchAction({
        meetingId: selectedMeetingId,
        records: payload,
      });

      if (res.success) {
        toast.success("Absensi Tersimpan", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Menyimpan Absensi", { description: res.message });
      }
    });
  };

  // Hitung ringkasan kehadiran untuk rapat terpilih
  const summary = useMemo(() => {
    let present = 0;
    let late = 0;
    let excused = 0;
    let absent = 0;
    for (const m of members) {
      const st = currentDraft[m.id]?.status ?? "present";
      if (st === "present") present++;
      else if (st === "late") late++;
      else if (st === "excused") excused++;
      else absent++;
    }
    const total = members.length;
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { present, late, excused, absent, total, rate };
  }, [currentDraft, members]);

  const hasSavedForSelected = records.some(
    (r) => r.meeting_id === selectedMeetingId
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Absensi Rapat
          </h1>
          <p className="mt-1 text-sm text-[#B8BEC9]">
            Catat kehadiran seluruh anggota aktif pada setiap rapat internal
            GLINESHA.
          </p>
        </div>

        {meetings.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Pilih rapat"
              value={selectedMeetingId}
              onChange={(e) => setSelectedMeetingId(e.target.value)}
              className="h-10 rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm font-medium text-[#F4F6FA]"
            >
              {meetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.meeting_date} — {m.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {meetings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center">
          <ClipboardCheck className="mx-auto h-9 w-9 text-[#A8B0BE]" />
          <p className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
            Belum Ada Rapat untuk Diabsen
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Buat jadwal rapat terlebih dahulu di menu Meeting Schedule.
          </p>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#29354B] bg-[#151D2C] p-4">
              <div className="flex items-center justify-between text-xs text-[#B8BEC9] flex-wrap gap-2">
                <span>Tingkat Kehadiran</span>
                <Users className="h-4 w-4 text-[#AAB8D5]" />
              </div>
              <p className="mt-1.5 font-heading text-2xl font-bold text-[#F4F6FA]">
                {summary.rate}%
              </p>
              <p className="text-[11px] text-[#B8BEC9]">
                {hasSavedForSelected ? "Sudah tersimpan di database" : "Belum disimpan"}
              </p>
            </div>
            <div className="rounded-xl border border-[#29354B] bg-[#151D2C] p-4">
              <p className="text-xs text-[#B8BEC9]">Hadir / Terlambat</p>
              <p className="mt-1.5 font-heading text-2xl font-bold text-emerald-700">
                {summary.present}{" "}
                <span className="text-sm font-medium text-amber-700">
                  (+{summary.late} telat)
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-[#29354B] bg-[#151D2C] p-4">
              <p className="text-xs text-[#B8BEC9]">Izin</p>
              <p className="mt-1.5 font-heading text-2xl font-bold text-[#AAB8D5]">
                {summary.excused}
              </p>
            </div>
            <div className="rounded-xl border border-[#29354B] bg-[#151D2C] p-4">
              <p className="text-xs text-[#B8BEC9]">Tidak Hadir</p>
              <p className="mt-1.5 font-heading text-2xl font-bold text-red-600">
                {summary.absent}
              </p>
            </div>
          </div>

          {/* Attendance Table */}
          <div className="overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#29354B] bg-[#08090D] px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F6FA]">
                <ClipboardCheck className="h-4 w-4 text-[#AAB8D5]" />
                Daftar Kehadiran ({members.length} anggota aktif)
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={markAllPresent}
                  className="h-8 rounded-lg bg-[#151D2C] text-xs"
                >
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-emerald-700" />
                  Tandai Semua Hadir
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isPending}
                  onClick={handleSave}
                  className="h-8 rounded-lg bg-[#263858] text-xs text-white hover:bg-[#3F5281]"
                >
                  {isPending ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  Simpan Absensi
                </Button>
              </div>
            </div>

            <div className="divide-y divide-[#29354B]">
              {members.map((member) => {
                const row = currentDraft[member.id] ?? {
                  status: "present" as AttendanceStatus,
                  notes: "",
                };

                return (
                  <div
                    key={member.id}
                    className="grid items-center gap-3 px-5 py-3.5 md:grid-cols-[1.4fr_2fr_1.5fr]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#AAB8D5]">
                        {member.member_number ? `#${member.member_number}` : "—"}
                      </span>
                      <span className="text-sm font-semibold text-[#F4F6FA]">
                        {member.full_name}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(["present", "late", "excused", "absent"] as AttendanceStatus[]).map(
                        (st) => {
                          const active = row.status === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => updateMemberRow(member.id, { status: st })}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                active
                                  ? st === "present"
                                    ? "bg-emerald-700 text-white"
                                    : st === "late"
                                    ? "bg-amber-600 text-white"
                                    : st === "excused"
                                    ? "bg-[#3F5281] text-white"
                                    : "bg-red-600 text-white"
                                  : "border border-[#29354B] bg-[#151D2C] text-[#B8BEC9] hover:bg-[#08090D]"
                              }`}
                            >
                              {STATUS_LABELS[st]}
                            </button>
                          );
                        }
                      )}
                    </div>

                    <Input
                      value={row.notes}
                      onChange={(e) =>
                        updateMemberRow(member.id, { notes: e.target.value })
                      }
                      placeholder="Catatan (opsional, misal alasan izin)..."
                      className="h-9 rounded-lg text-xs"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <Badge
              variant="outline"
              className="rounded-lg border-[#29354B] bg-[#151D2C] px-3 py-1.5 text-xs text-[#B8BEC9]"
            >
              Pastikan klik &ldquo;Simpan Absensi&rdquo; setiap selesai mengubah
              daftar kehadiran.
            </Badge>
          </div>
        </>
      )}
    </div>
  );
}