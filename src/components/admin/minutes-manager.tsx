"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Edit3,
  FileText,
  Loader2,
  Send,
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveMeetingMinuteAction } from "@/app/admin/minutes/actions";

export interface MeetingMinuteItem {
  meetingId: string;
  meetingCode: string | null;
  meetingTitle: string;
  meetingDate: string;
  meetingStatus: string;
  pjrName: string | null;
  notulenName: string | null;
  canEdit: boolean;
  minute: {
    id: string;
    summary: string;
    discussionPoints: string;
    decisions: string;
    nextSteps: string;
    status: "draft" | "published";
    updatedAt: string;
    editorName: string | null;
  } | null;
}

interface MinutesManagerProps {
  items: MeetingMinuteItem[];
  title: string;
  subtitle: string;
  showDrafts?: boolean;
}

export function MinutesManager({
  items,
  title,
  subtitle,
  showDrafts = true,
}: MinutesManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editingItem, setEditingItem] = useState<MeetingMinuteItem | null>(null);

  const [summary, setSummary] = useState("");
  const [discussionPoints, setDiscussionPoints] = useState("");
  const [decisions, setDecisions] = useState("");
  const [nextSteps, setNextSteps] = useState("");

  const visibleItems = showDrafts
    ? items
    : items.filter(
        (item) => item.minute?.status === "published" || item.canEdit
      );

  const openEditor = (item: MeetingMinuteItem) => {
    setEditingItem(item);
    setSummary(item.minute?.summary ?? "");
    setDiscussionPoints(item.minute?.discussionPoints ?? "");
    setDecisions(item.minute?.decisions ?? "");
    setNextSteps(item.minute?.nextSteps ?? "");
  };

  const handleSave = (targetStatus: "draft" | "published") => {
    if (!editingItem) return;
    startTransition(async () => {
      const res = await saveMeetingMinuteAction({
        meetingId: editingItem.meetingId,
        summary,
        discussionPoints,
        decisions,
        nextSteps,
        status: targetStatus,
      });

      if (res.success) {
        toast.success("Notulensi Tersimpan", { description: res.message });
        setEditingItem(null);
        router.refresh();
      } else {
        toast.error("Gagal Menyimpan", { description: res.message });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[#B8BEC9]">{subtitle}</p>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center">
          <FileText className="mx-auto h-9 w-9 text-[#A8B0BE]" />
          <h2 className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
            Belum Ada Notulensi Tersedia
          </h2>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Notulensi akan tampil di sini setelah jadwal rapat dibuat dan dicatat
            oleh Admin atau petugas Notulensi.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleItems.map((item) => {
            const isPublished = item.minute?.status === "published";
            return (
              <article
                key={item.meetingId}
                className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {item.meetingCode && (
                        <span className="font-mono text-xs font-semibold text-[#AAB8D5]">
                          {item.meetingCode}
                        </span>
                      )}
                      {item.minute ? (
                        <Badge
                          className={
                            isPublished
                              ? "rounded-md bg-emerald-100 text-[11px] text-emerald-800"
                              : "rounded-md bg-amber-100 text-[11px] text-amber-800"
                          }
                        >
                          {isPublished ? "Terbit (Internal)" : "Draft"}
                        </Badge>
                      ) : (
                        <Badge className="rounded-md bg-[#08090D] text-[11px] text-[#B8BEC9]">
                          Belum Diisi
                        </Badge>
                      )}
                    </div>

                    <h2 className="mt-2 font-heading text-lg font-bold text-[#F4F6FA]">
                      {item.meetingTitle}
                    </h2>

                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#B8BEC9]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#AAB8D5]" />
                        {item.meetingDate}
                      </span>
                      <span>
                        PJR:{" "}
                        <strong className="text-[#F4F6FA]">
                          {item.pjrName ?? "—"}
                        </strong>
                      </span>
                      <span>
                        Notulensi:{" "}
                        <strong className="text-[#F4F6FA]">
                          {item.notulenName ?? "—"}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {item.canEdit && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => openEditor(item)}
                      className="rounded-lg bg-[#263858] text-xs text-white hover:bg-[#3F5281]"
                    >
                      <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                      {item.minute ? "Edit Notulensi" : "Tulis Notulensi"}
                    </Button>
                  )}
                </div>

                {item.minute ? (
                  <div className="mt-4 space-y-3 border-t border-[#29354B] pt-4 text-sm text-[#F4F6FA]">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#AAB8D5]">
                        Ringkasan Rapat
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#F4F6FA]">
                        {item.minute.summary}
                      </p>
                    </div>

                    {item.minute.discussionPoints && (
                      <div className="rounded-xl bg-[#08090D] p-3.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#AAB8D5]">
                          Poin Diskusi
                        </p>
                        <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#B8BEC9]">
                          {item.minute.discussionPoints}
                        </p>
                      </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                      {item.minute.decisions && (
                        <div className="rounded-xl border border-[#29354B] p-3.5">
                          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                            Keputusan Rapat
                          </p>
                          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#F4F6FA]">
                            {item.minute.decisions}
                          </p>
                        </div>
                      )}
                      {item.minute.nextSteps && (
                        <div className="rounded-xl border border-[#29354B] p-3.5">
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#AAB8D5]">
                            Tindak Lanjut
                          </p>
                          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#F4F6FA]">
                            {item.minute.nextSteps}
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="text-[11px] text-[#B8BEC9]">
                      Terakhir diperbarui: {item.minute.updatedAt.slice(0, 16).replace("T", " ")}
                      {item.minute.editorName ? ` oleh ${item.minute.editorName}` : ""}
                    </p>
                  </div>
                ) : (
                  <p className="mt-4 border-t border-[#29354B] pt-3 text-xs text-[#B8BEC9]">
                    Notulensi untuk rapat ini belum dicatat.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Editor Dialog */}
      <Dialog
        open={Boolean(editingItem)}
        onOpenChange={(open) => {
          if (!open) setEditingItem(null);
        }}
      >
        <DialogContent className="max-h-[88dvh] overflow-y-auto rounded-2xl border-[#29354B] bg-[#151D2C] sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-[#F4F6FA]">
              Editor Notulensi Internal
            </DialogTitle>
            <DialogDescription className="text-xs text-[#B8BEC9]">
              {editingItem?.meetingTitle} ({editingItem?.meetingDate}) — Dokumen
              ini bersifat rahasia internal anggota GLINESHA.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="min-summary" className="text-xs">
                Ringkasan Eksekutif Rapat *
              </Label>
              <Textarea
                id="min-summary"
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Ringkasan singkat tujuan dan hasil utama rapat..."
                className="rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="min-discussion" className="text-xs">
                Catatan & Poin Diskusi
              </Label>
              <Textarea
                id="min-discussion"
                rows={4}
                value={discussionPoints}
                onChange={(e) => setDiscussionPoints(e.target.value)}
                placeholder="- Evaluasi layanan bulan berjalan&#10;- Pembahasan jadwal program belajar..."
                className="rounded-lg"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="min-decisions" className="text-xs">
                  Keputusan Final
                </Label>
                <Textarea
                  id="min-decisions"
                  rows={4}
                  value={decisions}
                  onChange={(e) => setDecisions(e.target.value)}
                  placeholder="1. Disepakati peluncuran batch belajar...&#10;2. Pembagian PIC layanan..."
                  className="rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="min-next" className="text-xs">
                  Rencana Tindak Lanjut
                </Label>
                <Textarea
                  id="min-next"
                  rows={4}
                  value={nextSteps}
                  onChange={(e) => setNextSteps(e.target.value)}
                  placeholder="Daftar aksi lanjutan sebelum rapat berikutnya..."
                  className="rounded-lg"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingItem(null)}
                className="rounded-lg"
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => handleSave("draft")}
                className="rounded-lg border-[#3F5281] text-[#AAB8D5]"
              >
                {isPending ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="mr-1.5 h-4 w-4" />
                )}
                Simpan Draft
              </Button>
              <Button
                type="button"
                disabled={isPending}
                onClick={() => handleSave("published")}
                className="rounded-lg bg-[#263858] text-white hover:bg-[#3F5281]"
              >
                {isPending ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-1.5 h-4 w-4" />
                )}
                Terbitkan Notulensi
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}