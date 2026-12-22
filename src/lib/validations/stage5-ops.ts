import { z } from "zod";

export const saveMinuteSchema = z.object({
  meetingId: z.string().uuid("ID rapat tidak valid."),
  summary: z.string().trim().min(5, "Ringkasan rapat minimal 5 karakter.").max(3000),
  discussionPoints: z.string().trim().max(8000).optional().or(z.literal("")),
  decisions: z.string().trim().max(5000).optional().or(z.literal("")),
  nextSteps: z.string().trim().max(5000).optional().or(z.literal("")),
  status: z.enum(["draft", "published"]),
});

export const attendanceBatchSchema = z.object({
  meetingId: z.string().uuid("Pilih rapat terlebih dahulu."),
  records: z
    .array(
      z.object({
        memberId: z.string().uuid(),
        status: z.enum(["present", "late", "excused", "absent"]),
        notes: z.string().trim().max(250).optional().or(z.literal("")),
      })
    )
    .min(1, "Minimal 1 data kehadiran harus diisi."),
});

export const createTaskSchema = z.object({
  meetingId: z.string().uuid().optional().nullable().or(z.literal("")),
  title: z.string().trim().min(3, "Judul tugas minimal 3 karakter.").max(200),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  assigneeId: z.string().uuid("Pilih penanggung jawab tugas."),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD.")
    .optional()
    .or(z.literal("")),
  priority: z.enum(["low", "medium", "high"]),
});

export const updateTaskStatusSchema = z.object({
  taskId: z.string().uuid(),
  status: z.enum(["todo", "in_progress", "done", "blocked"]),
});

export const saveAnnouncementSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, "Judul pengumuman minimal 3 karakter.").max(180),
  content: z.string().trim().min(10, "Isi pengumuman minimal 10 karakter.").max(8000),
  category: z.enum(["general", "meeting", "urgent", "event"]),
  isPinned: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});