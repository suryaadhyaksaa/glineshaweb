import { z } from "zod";

export const createMemberSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(8, "Kata sandi awal minimal 8 karakter."),
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter.").max(120),
  nickname: z.string().trim().max(40).optional().or(z.literal("")),
  role: z.enum(["super_admin", "admin", "member"]),
  memberNumber: z.coerce
    .number()
    .int()
    .min(1, "Nomor anggota minimal 1.")
    .max(99, "Nomor anggota maksimal 99.")
    .optional()
    .nullable(),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  expertiseText: z.string().trim().max(300).optional().or(z.literal("")),
  bio: z.string().trim().max(500).optional().or(z.literal("")),
  includeInRotation: z.boolean().default(true),
  isPublic: z.boolean().default(true),
});

export const updateMemberSchema = z.object({
  id: z.string().uuid("ID anggota tidak valid."),
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter.").max(120),
  nickname: z.string().trim().max(40).optional().or(z.literal("")),
  role: z.enum(["super_admin", "admin", "member"]),
  memberNumber: z.coerce.number().int().min(1).max(99).optional().nullable(),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  expertiseText: z.string().trim().max(300).optional().or(z.literal("")),
  bio: z.string().trim().max(500).optional().or(z.literal("")),
  isActive: z.boolean(),
  includeInRotation: z.boolean(),
  isPublic: z.boolean(),
});

export const createMeetingSchema = z.object({
  title: z.string().trim().min(3, "Judul rapat minimal 3 karakter.").max(160),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  agenda: z.string().trim().max(3000).optional().or(z.literal("")),
  meetingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD."),
  startTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Format jam mulai tidak valid."),
  endTime: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, "Format jam selesai tidak valid.")
    .optional()
    .or(z.literal("")),
  locationType: z.enum(["online", "offline", "hybrid"]),
  locationDetail: z.string().trim().max(250).optional().or(z.literal("")),
  meetingLink: z.string().trim().url("Tautan rapat harus berupa URL valid.").optional().or(z.literal("")),
  isPublicSummary: z.boolean().default(false),
  autoAssignRotation: z.boolean().default(true),
});

export const overrideAssignmentSchema = z.object({
  meetingId: z.string().uuid(),
  roleType: z.enum(["pjr", "notulen"]),
  memberId: z.string().uuid("Pilih anggota pengganti."),
  overrideReason: z
    .string()
    .trim()
    .min(5, "Tuliskan alasan override minimal 5 karakter.")
    .max(300),
});