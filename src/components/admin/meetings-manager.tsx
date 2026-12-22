"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { MeetingStatus } from "@/types/database";
import {
  createMeetingAction,
  overrideMeetingAssignmentAction,
  runAutoAssignForExistingMeetingAction,
  updateMeetingStatusAction,
} from "@/app/admin/meetings/actions";

export interface MeetingAssignmentView {
  role_type: "pjr" | "notulen";
  member_id: string;
  is_manual_override: boolean;
  override_reason: string | null;
  member_name: string;
}

export interface AdminMeetingView {
  id: string;
  meeting_code: string | null;
  title: string;
  description: string | null;
  agenda: string | null;
  meeting_date: string;
  start_time: string;
  end_time: string | null;
  location_type: "online" | "offline" | "hybrid";
  location_detail: string | null;
  meeting_link: string | null;
  status: MeetingStatus;
  is_public_summary: boolean;
  assignments: MeetingAssignmentView[];
}

interface MeetingsManagerProps {
  meetings: AdminMeetingView[];
  activeMembers: { id: string; full_name: string; member_number: number | null }[];
}

const STATUS_STYLE: Record<MeetingStatus, { label: string; className: string }> = {
  scheduled: { label: "Terjadwal", className: "bg-[#263858] text-[#F4F6FA]" },
  ongoing: { label: "Berlangsung", className: "bg-[#3F5281] text-white" },
  completed: { label: "Selesai", className: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "Dibatalkan", className: "bg-red-100 text-red-700" },
};

export function MeetingsManager({
  meetings,
  activeMembers,
}: MeetingsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Create form state
  const [title, setTitle] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [startTime, setStartTime] = useState("19:30");
  const [endTime, setEndTime] = useState("21:00");
  const [locationType, setLocationType] = useState<"online" | "offline" | "hybrid">("online");
  const [locationDetail, setLocationDetail] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [agenda, setAgenda] = useState("");
  const [isPublicSummary, setIsPublicSummary] = useState(true);
  const [autoAssignRotation, setAutoAssignRotation] = useState(true);

  // Override dialog state
  const [overrideTarget, setOverrideTarget] = useState<{
    meetingId: string;
    meetingTitle: string;
    roleType: "pjr" | "notulen";
  } | null>(null);
  const [overrideMemberId, setOverrideMemberId] = useState("");
  const [overrideReason, setOverrideReason] = useState("");

  const handleCreateMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createMeetingAction({
        title,
        meetingDate,
        startTime,
        endTime,
        locationType,
        locationDetail,
        meetingLink,
        agenda,
        isPublicSummary,
        autoAssignRotation,
      });

      if (res.success) {
        toast.success("Rapat Dijadwalkan", { description: res.message });
        setTitle("");
        setLocationDetail("");
        setMeetingLink("");
        setAgenda("");
        setIsCreateOpen(false);
        router.refresh();
      } else {
        toast.error("Gagal Membuat Rapat", { description: res.message });
      }
    });
  };

  const handleStatusChange = (meetingId: string, status: MeetingStatus) => {
    startTransition(async () => {
      const res = await updateMeetingStatusAction({ meetingId, status });
      if (res.success) {
        toast.success("Status Rapat Diperbarui", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Memperbarui Status", { description: res.message });
      }
    });
  };

  const handleOverrideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideTarget) return;

    startTransition(async () => {
      const res = await overrideMeetingAssignmentAction({
        meetingId: overrideTarget.meetingId,
        roleType: overrideTarget.roleType,
        memberId: overrideMemberId,
        overrideReason,
      });

      if (res.success) {
        toast.success("Override Tersimpan", { description: res.message });
        setOverrideTarget(null);
        setOverrideMemberId("");
        setOverrideReason("");
        router.refresh();
      } else {
        toast.error("Gagal Menyimpan Override", { description: res.message });
      }
    });
  };

  const handleAutoAssignExisting = (meetingId: string) => {
    startTransition(async () => {
      const res = await runAutoAssignForExistingMeetingAction(meetingId);
      if (res.success) {
        toast.success("Rotasi Otomatis Dijalankan", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Auto-Assign", { description: res.message });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Jadwal Rapat & Penugasan
          </h1>
          <p className="mt-1 text-sm text-[#B8BEC9]">
            Buat rapat rutin/khusus dengan penugasan otomatis PJR & Notulensi
            (zona waktu WIB).
          </p>
        </div>

        <Button
          onClick={() => setIsCreateOpen(true)}
          className="h-10 rounded-lg bg-[#263858] px-4 text-sm text-white hover:bg-[#3F5281]"
        >
          <Plus className="mr-2 h-4 w-4" />
          Jadwalkan Rapat Baru
        </Button>
      </div>

      {meetings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center">
          <Calendar className="mx-auto h-9 w-9 text-[#A8B0BE]" />
          <h2 className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
            Belum Ada Jadwal Rapat
          </h2>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Klik &ldquo;Jadwalkan Rapat Baru&rdquo; untuk membuat rapat pertama
            dan menguji mesin rotasi otomatis.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {meetings.map((meeting) => {
            const pjr = meeting.assignments.find((a) => a.role_type === "pjr");
            const notulen = meeting.assignments.find((a) => a.role_type === "notulen");
            const badge = STATUS_STYLE[meeting.status];

            return (
              <article
                key={meeting.id}
                className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {meeting.meeting_code && (
                        <span className="font-mono text-xs font-semibold text-[#AAB8D5]">
                          {meeting.meeting_code}
                        </span>
                      )}
                      <Badge className={`rounded-md text-[11px] ${badge.className}`}>
                        {badge.label}
                      </Badge>
                      {meeting.is_public_summary && (
                        <Badge
                          variant="outline"
                          className="rounded-md border-[#29354B] text-[11px] text-[#B8BEC9]"
                        >
                          Tampil di Jadwal Publik
                        </Badge>
                      )}
                    </div>
                    <h2 className="mt-2 font-heading text-lg font-bold text-[#F4F6FA]">
                      {meeting.title}
                    </h2>
                  </div>

                  {/* Status Selector */}
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Ubah status rapat"
                      disabled={isPending}
                      value={meeting.status}
                      onChange={(e) =>
                        handleStatusChange(meeting.id, e.target.value as MeetingStatus)
                      }
                      className="h-9 rounded-lg border border-[#29354B] bg-[#08090D] px-3 text-xs font-medium text-[#F4F6FA]"
                    >
                      <option value="scheduled">Terjadwal</option>
                      <option value="ongoing">Berlangsung</option>
                      <option value="completed">Selesai (Tutup Giliran)</option>
                      <option value="cancelled">Dibatalkan (Kembalikan Giliran)</option>
                    </select>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#B8BEC9]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#AAB8D5]" />
                    {meeting.meeting_date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#AAB8D5]" />
                    {meeting.start_time.slice(0, 5)}
                    {meeting.end_time ? ` – ${meeting.end_time.slice(0, 5)}` : ""} WIB
                  </span>
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <MapPin className="h-3.5 w-3.5 text-[#AAB8D5]" />
                    {meeting.location_type}
                    {meeting.location_detail ? ` • ${meeting.location_detail}` : ""}
                  </span>
                  {meeting.meeting_link && (
                    <a
                      href={meeting.meeting_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#AAB8D5] hover:underline"
                    >
                      Tautan Rapat
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {meeting.agenda && (
                  <p className="mt-3 rounded-xl bg-[#08090D] p-3 text-xs leading-relaxed text-[#B8BEC9] whitespace-pre-line">
                    <strong className="text-[#F4F6FA]">Agenda:</strong> {meeting.agenda}
                  </p>
                )}

                {/* Assignments Grid */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {(["pjr", "notulen"] as const).map((roleType) => {
                    const current = roleType === "pjr" ? pjr : notulen;
                    const label =
                      roleType === "pjr"
                        ? "Penanggung Jawab Rapat (PJR)"
                        : "Penanggung Jawab Notulensi";

                    return (
                      <div
                        key={roleType}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#29354B] bg-[#08090D] px-4 py-3 flex-wrap"
                      >
                        <div>
                          <p className="text-[11px] font-medium text-[#B8BEC9]">
                            {label}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[#F4F6FA]">
                            {current ? current.member_name : "Belum ditetapkan"}
                          </p>
                          {current?.is_manual_override && (
                            <p className="text-[10px] text-amber-700">
                              Override manual: {current.override_reason}
                            </p>
                          )}
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setOverrideTarget({
                              meetingId: meeting.id,
                              meetingTitle: meeting.title,
                              roleType,
                            });
                            setOverrideMemberId(current?.member_id ?? "");
                            setOverrideReason("");
                          }}
                          className="h-8 rounded-lg border-[#29354B] bg-[#151D2C] px-2.5 text-xs"
                        >
                          <UserCog className="mr-1 h-3.5 w-3.5" />
                          Override
                        </Button>
                      </div>
                    );
                  })}
                </div>

                {(!pjr || !notulen) && (
                  <div className="mt-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleAutoAssignExisting(meeting.id)}
                      className="rounded-lg border-[#3F5281]/40 text-xs text-[#AAB8D5]"
                    >
                      <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                      Tetapkan PJR & Notulensi Otomatis dari Rotasi
                    </Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Create Meeting Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-h-[88dvh] overflow-y-auto rounded-2xl border-[#29354B] bg-[#151D2C] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-[#F4F6FA]">
              Jadwalkan Rapat Baru
            </DialogTitle>
            <DialogDescription className="text-xs text-[#B8BEC9]">
              Aktifkan Auto-Assign untuk otomatis menarik giliran PJR & Notulensi
              berikutnya.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateMeeting} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="m-title" className="text-xs">Judul Rapat *</Label>
              <Input
                id="m-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Rapat Evaluasi Bulanan & Layanan"
                className="h-10 rounded-lg"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="m-date" className="text-xs">Tanggal *</Label>
                <Input
                  id="m-date"
                  type="date"
                  required
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-start" className="text-xs">Mulai (WIB) *</Label>
                <Input
                  id="m-start"
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-end" className="text-xs">Selesai (WIB)</Label>
                <Input
                  id="m-end"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="m-locType" className="text-xs">Format Rapat</Label>
                <select
                  id="m-locType"
                  value={locationType}
                  onChange={(e) =>
                    setLocationType(e.target.value as "online" | "offline" | "hybrid")
                  }
                  className="h-10 w-full rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm"
                >
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-locDetail" className="text-xs">Lokasi / Platform</Label>
                <Input
                  id="m-locDetail"
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="Google Meet / Basecamp"
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="m-link" className="text-xs">Tautan Rapat (Opsional)</Label>
              <Input
                id="m-link"
                type="url"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/..."
                className="h-10 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="m-agenda" className="text-xs">Agenda Pembahasan</Label>
              <Textarea
                id="m-agenda"
                rows={3}
                value={agenda}
                onChange={(e) => setAgenda(e.target.value)}
                placeholder="1. Review layanan aktif&#10;2. Persiapan kelas pembelajaran..."
                className="rounded-lg"
              />
            </div>

            <div className="space-y-2 rounded-xl bg-[#08090D] p-3.5 text-xs">
              <label className="flex cursor-pointer items-center gap-2 font-medium text-[#F4F6FA]">
                <input
                  type="checkbox"
                  checked={autoAssignRotation}
                  onChange={(e) => setAutoAssignRotation(e.target.checked)}
                  className="h-4 w-4 accent-[#3F5281]"
                />
                Tetapkan PJR & Notulensi otomatis dari siklus rotasi aktif
              </label>
              <label className="flex cursor-pointer items-center gap-2 font-medium text-[#F4F6FA]">
                <input
                  type="checkbox"
                  checked={isPublicSummary}
                  onChange={(e) => setIsPublicSummary(e.target.checked)}
                  className="h-4 w-4 accent-[#3F5281]"
                />
                Tampilkan jadwal (tanpa notulensi internal) di halaman publik
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-[#263858] text-white hover:bg-[#3F5281]"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Simpan Jadwal
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Override Dialog */}
      <Dialog
        open={Boolean(overrideTarget)}
        onOpenChange={(open) => {
          if (!open) setOverrideTarget(null);
        }}
      >
        <DialogContent className="rounded-2xl border-[#29354B] bg-[#151D2C] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-[#F4F6FA]">
              Override Manual {overrideTarget?.roleType.toUpperCase()}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#B8BEC9]">
              {overrideTarget?.meetingTitle}. Slot antrean rotasi petugas
              sebelumnya akan dikembalikan ke pending.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleOverrideSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="o-member" className="text-xs">Pilih Anggota Pengganti *</Label>
              <select
                id="o-member"
                required
                value={overrideMemberId}
                onChange={(e) => setOverrideMemberId(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm"
              >
                <option value="">-- Pilih anggota --</option>
                {activeMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.member_number ? `#${m.member_number} — ` : ""}
                    {m.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="o-reason" className="text-xs">Alasan Override *</Label>
              <Textarea
                id="o-reason"
                required
                minLength={5}
                rows={3}
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Misal: Petugas sebelumnya sedang berhalangan hadir..."
                className="rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOverrideTarget(null)}
                className="rounded-lg"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-[#263858] text-white hover:bg-[#3F5281]"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Simpan Override
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}