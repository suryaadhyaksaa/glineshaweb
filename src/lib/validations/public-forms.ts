import { z } from "zod";

export const serviceRequestSchema = z.object({
  serviceSlug: z.string().min(1, "Pilih layanan terlebih dahulu."),
  serviceName: z.string().min(1),
  requesterName: z
    .string()
    .trim()
    .min(2, "Nama pemohon minimal 2 karakter.")
    .max(120, "Nama terlalu panjang."),
  requesterEmail: z.string().trim().email("Format alamat email tidak valid."),
  organization: z.string().trim().max(120).optional().or(z.literal("")),
  projectBrief: z
    .string()
    .trim()
    .min(20, "Jelaskan kebutuhan layanan minimal 20 karakter.")
    .max(2000, "Deskripsi maksimal 2000 karakter."),
  preferredTimeline: z.string().trim().max(120).optional().or(z.literal("")),
});

export type ServiceRequestValues = z.infer<typeof serviceRequestSchema>;

export const learningRegistrationSchema = z.object({
  programSlug: z.string().min(1),
  programTitle: z.string().min(1),
  participantName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(120),
  participantEmail: z.string().trim().email("Format email tidak valid."),
  affiliation: z.string().trim().max(120).optional().or(z.literal("")),
  motivation: z
    .string()
    .trim()
    .min(15, "Tuliskan tujuan mengikuti program minimal 15 karakter.")
    .max(1000),
});

export type LearningRegistrationValues = z.infer<
  typeof learningRegistrationSchema
>;

export const contactMessageSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(2, "Nama pengirim minimal 2 karakter.")
    .max(120),
  senderEmail: z.string().trim().email("Format alamat email tidak valid."),
  subject: z
    .string()
    .trim()
    .min(4, "Subjek pesan minimal 4 karakter.")
    .max(150),
  message: z
    .string()
    .trim()
    .min(15, "Isi pesan minimal 15 karakter.")
    .max(2000),
});

export type ContactMessageValues = z.infer<typeof contactMessageSchema>;
