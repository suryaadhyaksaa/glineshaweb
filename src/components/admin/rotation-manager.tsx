"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  FastForward,
  History,
  Loader2,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RotationRoleType } from "@/types/database";
import type { RotationCycleWithQueue } from "@/services/rotation.service";
import {
  generateRotationCycleAction,
  updateQueueStatusAction,
} from "@/app/admin/rotation/actions";

interface RotationManagerProps {
  pjrCycle: RotationCycleWithQueue | null;
  notulenCycle: RotationCycleWithQueue | null;
  historyCycles: {
    id: string;
    role_type: RotationRoleType;
    cycle_number: number;
    started_at: string;
    completed_at: string | null;
  }[];
  eligibleMemberCount: number;
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Menunggu Giliran",
    className: "bg-[#263858] text-[#F4F6FA]",
  },
  assigned: {
    label: "Ditugaskan",
    className: "bg-[#3F5281] text-white",
  },
  completed: {
    label: "Selesai",
    className: "bg-emerald-100 text-emerald-800",
  },
  skipped: {
    label: "Dilewati",
    className: "bg-amber-100 text-amber-800",
  },
};

export function RotationManager({
  pjrCycle,
  notulenCycle,
  historyCycles,
  eligibleMemberCount,
}: RotationManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleGenerate = (roleType: RotationRoleType, hasActive: boolean) => {
    const label = roleType === "pjr" ? "PJR" : "Notulensi";
    if (
      hasActive &&
      !window.confirm(
        `Buat siklus acak baru untuk ${label}? Siklus aktif saat ini akan ditutup dan diarsipkan.`
      )
    ) {
      return;
    }

    startTransition(async () => {
      const res = await generateRotationCycleAction(roleType);
      if (res.success) {
        toast.success("Siklus Rotasi Dibuat", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Membuat Siklus", { description: res.message });
      }
    });
  };

  const handleQueueStatus = (
    queueId: string,
    status: "pending" | "completed" | "skipped"
  ) => {
    startTransition(async () => {
      const res = await updateQueueStatusAction({ queueId, status });
      if (res.success) {
        toast.success("Antrean Diperbarui", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Memperbarui", { description: res.message });
      }
    });
  };

  const renderCycleCard = (
    title: string,
    subtitle: string,
    roleType: RotationRoleType,
    cycle: RotationCycleWithQueue | null
  ) => {
    const total = cycle?.queue.length ?? 0;
    const done =
      cycle?.queue.filter(
        (q) => q.status === "completed" || q.status === "assigned" || q.status === "skipped"
      ).length ?? 0;
    const progressPct = total > 0 ? Math.round((done / total) * 100) : 0;

    return (
      <div className="flex flex-col rounded-2xl border border-[#29354B] bg-[#151D2C]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#29354B] p-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-lg font-bold text-[#F4F6FA]">
                {title}
              </h2>
              {cycle && (
                <Badge className="rounded-md bg-[#263858] text-white">
                  Siklus #{cycle.cycle_number}
                </Badge>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#B8BEC9]">{subtitle}</p>
          </div>

          <Button
            type="button"
            size="sm"
            disabled={isPending}
            onClick={() => handleGenerate(roleType, Boolean(cycle))}
            className="rounded-lg bg-[#263858] text-xs text-white hover:bg-[#3F5281]"
          >
            {isPending ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Shuffle className="mr-1.5 h-3.5 w-3.5" />
            )}
            {cycle ? "Acak Siklus Baru" : "Inisialisasi Siklus"}
          </Button>
        </div>

        {cycle ? (
          <div className="flex-1 p-5">
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs text-[#B8BEC9] flex-wrap gap-2">
                <span>Progres Siklus</span>
                <span className="font-semibold text-[#F4F6FA]">
                  {done} / {total} giliran terpakai ({progressPct}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#263858]">
                <div
                  className="h-full rounded-full bg-[#3F5281] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Queue Items */}
            <div className="space-y-2.5">
              {cycle.queue.map((item) => {
                const badge = STATUS_BADGE[item.status] ?? STATUS_BADGE.pending;
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#29354B] bg-[#08090D] px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#151D2C] font-mono text-xs font-bold text-[#AAB8D5] border border-[#29354B]">
                        {item.queue_order}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#F4F6FA]">
                          {item.member?.full_name ?? "Anggota"}
                        </p>
                        {item.meeting ? (
                          <p className="text-[11px] text-[#B8BEC9]">
                            Rapat: {item.meeting.title} ({item.meeting.meeting_date})
                          </p>
                        ) : (
                          <p className="text-[11px] text-[#B8BEC9]">
                            Belum ditugaskan ke rapat
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge className={`rounded-md text-[11px] ${badge.className}`}>
                        {badge.label}
                      </Badge>

                      {item.status === "pending" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleQueueStatus(item.id, "skipped")}
                          title="Lewati giliran sementara"
                          className="h-7 px-2 text-xs text-[#B8BEC9] hover:text-amber-700"
                        >
                          <FastForward className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      {item.status === "assigned" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleQueueStatus(item.id, "completed")}
                          title="Tandai selesai"
                          className="h-7 px-2 text-xs text-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      {item.status === "skipped" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleQueueStatus(item.id, "pending")}
                          title="Kembalikan ke antrean pending"
                          className="h-7 px-2 text-xs text-[#AAB8D5]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
            <Clock className="h-8 w-8 text-[#A8B0BE]" />
            <p className="mt-3 font-heading text-sm font-semibold text-[#F4F6FA]">
              Belum Ada Siklus Aktif
            </p>
            <p className="mt-1 max-w-xs text-xs text-[#B8BEC9]">
              Klik &ldquo;Inisialisasi Siklus&rdquo; atau buat rapat baru dengan
              opsi Auto-Assign untuk memulai pengacakan otomatis.
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Automatic Meeting Rotation
          </h1>
          <p className="mt-1 text-sm text-[#B8BEC9]">
            Pengacakan giliran independen untuk PJR & Notulensi tanpa pengulangan
            dalam satu siklus ({eligibleMemberCount} anggota peserta rotasi).
          </p>
        </div>
      </div>

      {/* Dual Cycle Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {renderCycleCard(
          "Rotasi PJR",
          "Penanggung Jawab Rapat (memimpin & mengkoordinasi jalannya rapat)",
          "pjr",
          pjrCycle
        )}
        {renderCycleCard(
          "Rotasi Notulensi",
          "Penanggung Jawab Notulensi (mencatat keputusan & tindak lanjut rapat)",
          "notulen",
          notulenCycle
        )}
      </div>

      {/* Previous Cycles Archive */}
      <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
        <div className="flex items-center gap-2 font-heading text-base font-bold text-[#F4F6FA]">
          <History className="h-4 w-4 text-[#AAB8D5]" />
          Riwayat Siklus Sebelumnya
        </div>

        {historyCycles.length === 0 ? (
          <p className="mt-3 text-xs text-[#B8BEC9]">
            Belum ada siklus yang selesai diarsipkan.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {historyCycles.map((hc) => (
              <div
                key={hc.id}
                className="rounded-xl border border-[#29354B] bg-[#08090D] p-3.5 text-xs"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-bold uppercase text-[#AAB8D5]">
                    {hc.role_type}
                  </span>
                  <span className="font-mono font-semibold text-[#F4F6FA]">
                    Siklus #{hc.cycle_number}
                  </span>
                </div>
                <p className="mt-2 text-[#B8BEC9]">
                  Mulai: {hc.started_at.slice(0, 10)}
                </p>
                {hc.completed_at && (
                  <p className="text-[#B8BEC9]">
                    Selesai: {hc.completed_at.slice(0, 10)}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}