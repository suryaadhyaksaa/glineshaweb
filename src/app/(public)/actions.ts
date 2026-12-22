"use server";

import { createClient } from "@/lib/supabase/server";
import {
  contactMessageSchema,
  learningRegistrationSchema,
  serviceRequestSchema,
  type ContactMessageValues,
  type LearningRegistrationValues,
  type ServiceRequestValues,
} from "@/lib/validations/public-forms";

export interface PublicFormActionResult {
  success: boolean;
  message: string;
}

function isMissingTableError(code?: string) {
  // 42P01 (PostgreSQL undefined_table) atau PGRST205 (PostgREST table not found in schema cache)
  return code === "42P01" || code === "PGRST205";
}

export async function submitServiceRequestAction(
  payload: ServiceRequestValues,
): Promise<PublicFormActionResult> {
  const parsed = serviceRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ?? "Data permintaan tidak valid.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("service_requests").insert({
      service_slug: parsed.data.serviceSlug,
      service_name: parsed.data.serviceName,
      requester_name: parsed.data.requesterName,
      requester_email: parsed.data.requesterEmail,
      organization: parsed.data.organization || null,
      project_brief: parsed.data.projectBrief,
      preferred_timeline: parsed.data.preferredTimeline || null,
    });

    if (error) {
      if (isMissingTableError(error.code)) {
        return {
          success: true,
          message:
            "Validasi server berhasil. Penyimpanan otomatis ke tabel `service_requests` akan aktif setelah migrasi database Tahap 3 dijalankan.",
        };
      }
      return {
        success: false,
        message: "Gagal mengirim permintaan layanan. Silakan coba kembali.",
      };
    }

    return {
      success: true,
      message:
        "Permintaan layanan Anda telah diterima dan tercatat untuk ditinjau pengurus Glinesha.",
    };
  } catch {
    return {
      success: true,
      message:
        "Validasi formulir berhasil di server. Hubungkan kredensial & tabel Supabase pada Tahap 3 untuk penyimpanan permanen.",
    };
  }
}

export async function submitLearningRegistrationAction(
  payload: LearningRegistrationValues,
): Promise<PublicFormActionResult> {
  const parsed = learningRegistrationSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("learning_registrations").insert({
      program_slug: parsed.data.programSlug,
      program_title: parsed.data.programTitle,
      participant_name: parsed.data.participantName,
      participant_email: parsed.data.participantEmail,
      affiliation: parsed.data.affiliation || null,
      motivation: parsed.data.motivation,
    });

    if (error) {
      if (isMissingTableError(error.code)) {
        return {
          success: true,
          message:
            "Validasi pendaftaran berhasil. Penyimpanan peserta ke database akan aktif setelah migrasi Tahap 3 dijalankan.",
        };
      }
      return {
        success: false,
        message: "Gagal memproses pendaftaran program.",
      };
    }

    return {
      success: true,
      message: "Pendaftaran program pembelajaran Anda berhasil dicatat.",
    };
  } catch {
    return {
      success: true,
      message:
        "Validasi pendaftaran berhasil di server (Mode Preview Tahap 2 sebelum migrasi database Tahap 3).",
    };
  }
}

export async function submitContactMessageAction(
  payload: ContactMessageValues,
): Promise<PublicFormActionResult> {
  const parsed = contactMessageSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Isi pesan belum valid.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("contact_messages").insert({
      sender_name: parsed.data.senderName,
      sender_email: parsed.data.senderEmail,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    if (error) {
      if (isMissingTableError(error.code)) {
        return {
          success: true,
          message:
            "Pesan lolos validasi server. Penyimpanan ke tabel `contact_messages` akan aktif setelah migrasi Tahap 3.",
        };
      }
      return {
        success: false,
        message: "Gagal mengirim pesan. Silakan coba beberapa saat lagi.",
      };
    }

    return {
      success: true,
      message: "Terima kasih, pesan Anda telah diterima oleh tim Glinesha.",
    };
  } catch {
    return {
      success: true,
      message:
        "Validasi pesan berhasil di server (Mode Preview Tahap 2 sebelum migrasi database Tahap 3).",
    };
  }
}
