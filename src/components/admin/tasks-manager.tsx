"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckSquare,
  Loader2,
  Plus,
  Trash2,
  User,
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
import {
  createTaskAction,
  deleteTaskAction,
  updateTaskStatusAction,
} from "@/app/admin/tasks/actions";

export type TaskStatus = "todo" | "in_progress" | "done" | "blocked";
export type TaskPriority = "low" | "medium" | "high";

export interface TaskItemView {
  id: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  assigneeId: string | null;
  assigneeName: string;
  meetingTitle: string | null;
}

interface TasksManagerProps {
  tasks: TaskItemView[];
  currentUserId: string;
  isAdmin: boolean;
  members?: { id: string; full_name: string; member_number: number | null }[];
  meetings?: { id: string; title: string; meeting_date: string }[];
}

const PRIORITY_STYLE: Record<TaskPriority, { label: string; className: string }> = {
  low: { label: "Rendah", className: "bg-[#08090D] text-[#B8BEC9]" },
  medium: { label: "Sedang", className: "bg-[#263858] text-[#AAB8D5]" },
  high: { label: "Prioritas Tinggi", className: "bg-red-100 text-red-700" },
};

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "Belum Mulai",
  in_progress: "Dikerjakan",
  done: "Selesai",
  blocked: "Terhambat",
};

export function TasksManager({
  tasks,
  currentUserId,
  isAdmin,
  members = [],
  meetings = [],
}: TasksManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | TaskStatus>("all");
  const [onlyMine, setOnlyMine] = useState(!isAdmin);

  // Create form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [meetingId, setMeetingId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");

  const filteredTasks = tasks.filter((t) => {
    if (onlyMine && t.assigneeId !== currentUserId) return false;
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createTaskAction({
        title,
        description,
        assigneeId,
        meetingId: meetingId || null,
        dueDate,
        priority,
      });

      if (res.success) {
        toast.success("Tugas Dibuat", { description: res.message });
        setTitle("");
        setDescription("");
        setAssigneeId("");
        setMeetingId("");
        setDueDate("");
        setPriority("medium");
        setIsCreateOpen(false);
        router.refresh();
      } else {
        toast.error("Gagal Membuat Tugas", { description: res.message });
      }
    });
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    startTransition(async () => {
      const res = await updateTaskStatusAction({ taskId, status });
      if (res.success) {
        toast.success("Status Diperbarui", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Memperbarui", { description: res.message });
      }
    });
  };

  const handleDelete = (taskId: string) => {
    if (!window.confirm("Hapus tugas tindak lanjut ini?")) return;
    startTransition(async () => {
      const res = await deleteTaskAction(taskId);
      if (res.success) {
        toast.success("Tugas Dihapus", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Menghapus", { description: res.message });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
            {isAdmin ? "Tugas & Tindak Lanjut" : "Tugas Tindak Lanjut Saya"}
          </h1>
          <p className="mt-1 text-sm text-[#B8BEC9]">
            Kelola tindak lanjut hasil rapat dan pantau progres penyelesaian tim.
          </p>
        </div>

        {isAdmin && (
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="h-10 rounded-lg bg-[#263858] px-4 text-sm text-white hover:bg-[#3F5281]"
          >
            <Plus className="mr-2 h-4 w-4" />
            Tambah Tugas Baru
          </Button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#29354B] bg-[#151D2C] p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(["all", "todo", "in_progress", "done", "blocked"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? "bg-[#263858] text-white"
                    : "bg-[#08090D] text-[#B8BEC9] hover:text-[#F4F6FA]"
                }`}
              >
                {st === "all" ? "Semua Status" : STATUS_LABEL[st]}
              </button>
            )
          )}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#F4F6FA]">
          <input
            type="checkbox"
            checked={onlyMine}
            onChange={(e) => setOnlyMine(e.target.checked)}
            className="h-4 w-4 accent-[#3F5281]"
          />
          Hanya tugas saya
        </label>
      </div>

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center">
          <CheckSquare className="mx-auto h-9 w-9 text-[#A8B0BE]" />
          <p className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
            Tidak Ada Tugas pada Filter Ini
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Semua tugas sudah diselesaikan atau belum ada penugasan baru.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const canUpdateStatus = isAdmin || task.assigneeId === currentUserId;
            const prio = PRIORITY_STYLE[task.priority] ?? PRIORITY_STYLE.medium;

            return (
              <div
                key={task.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={`rounded-md text-[11px] ${prio.className}`}>
                      {prio.label}
                    </Badge>
                    {task.meetingTitle && (
                      <Badge
                        variant="outline"
                        className="rounded-md border-[#29354B] text-[11px] text-[#B8BEC9]"
                      >
                        Rapat: {task.meetingTitle}
                      </Badge>
                    )}
                  </div>

                  <h2
                    className={`font-heading text-base font-bold ${
                      task.status === "done"
                        ? "text-[#B8BEC9] line-through"
                        : "text-[#F4F6FA]"
                    }`}
                  >
                    {task.title}
                  </h2>

                  {task.description && (
                    <p className="text-xs leading-relaxed text-[#B8BEC9]">
                      {task.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#B8BEC9]">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-[#AAB8D5]" />
                      PIC: <strong className="text-[#F4F6FA]">{task.assigneeName}</strong>
                    </span>
                    {task.dueDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#AAB8D5]" />
                        Tenggat: {task.dueDate}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {canUpdateStatus ? (
                    <select
                      aria-label="Ubah status tugas"
                      disabled={isPending}
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(task.id, e.target.value as TaskStatus)
                      }
                      className="h-9 rounded-lg border border-[#29354B] bg-[#08090D] px-3 text-xs font-medium text-[#F4F6FA]"
                    >
                      <option value="todo">Belum Mulai</option>
                      <option value="in_progress">Dikerjakan</option>
                      <option value="done">Selesai</option>
                      <option value="blocked">Terhambat</option>
                    </select>
                  ) : (
                    <Badge className="rounded-md bg-[#08090D] text-xs text-[#F4F6FA]">
                      {STATUS_LABEL[task.status]}
                    </Badge>
                  )}

                  {isAdmin && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleDelete(task.id)}
                      className="h-9 w-9 p-0 text-[#B8BEC9] hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Task Dialog */}
      {isAdmin && (
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="rounded-2xl border-[#29354B] bg-[#151D2C] sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading text-lg text-[#F4F6FA]">
                Tambah Tugas Tindak Lanjut
              </DialogTitle>
              <DialogDescription className="text-xs text-[#B8BEC9]">
                Anggota terpilih akan langsung menerima notifikasi internal.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="t-title" className="text-xs">
                  Judul Tugas *
                </Label>
                <Input
                  id="t-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Misal: Susun silabus kelas React dasar"
                  className="h-10 rounded-lg"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="t-assignee" className="text-xs">
                    Penanggung Jawab (PIC) *
                  </Label>
                  <select
                    id="t-assignee"
                    required
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm"
                  >
                    <option value="">-- Pilih anggota --</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.member_number ? `#${m.member_number} — ` : ""}
                        {m.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="t-priority" className="text-xs">
                    Prioritas
                  </Label>
                  <select
                    id="t-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="h-10 w-full rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm"
                  >
                    <option value="low">Rendah</option>
                    <option value="medium">Sedang</option>
                    <option value="high">Prioritas Tinggi</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="t-due" className="text-xs">
                    Tenggat Waktu
                  </Label>
                  <Input
                    id="t-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="h-10 rounded-lg"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="t-meeting" className="text-xs">
                    Terkait Rapat (Opsional)
                  </Label>
                  <select
                    id="t-meeting"
                    value={meetingId}
                    onChange={(e) => setMeetingId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm"
                  >
                    <option value="">-- Tugas Umum --</option>
                    {meetings.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.meeting_date} — {m.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="t-desc" className="text-xs">
                  Detail / Catatan
                </Label>
                <Textarea
                  id="t-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Rincian deliverable atau referensi tugas..."
                  className="rounded-lg"
                />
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
                  Simpan Tugas
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}