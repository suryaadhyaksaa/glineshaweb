"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { recordAuditLog, requireAdmin } from "@/lib/auth/rbac";
import {
  createMeetingSchema,
  overrideAssignmentSchema,
} from "@/lib/validations/admin-ops";
import { autoAssignMeetingRoles } from "@/services/rotation.service";
import type { MeetingStatus } from "@/types/database";

export interface MeetingActionResult {
  success: boolean;
  message: string;
}

function buildMeetingCode(meetingDate: string): string {
  const compactDate = meetingDate.replace(/-/g, "");
  const suffix = String(Date.now()).slice(-4);
  return `MTG-${compactDate}-${suffix}`;
}

export async function createMeetingAction(input: {
  title: string;
  description?: string;
  agenda?: string;
  meetingDate: string;
  startTime: string;
  endTime?: string;
  locationType: "online" | "offline" | "hybrid";
  locationDetail?: string;
  meetingLink?: string;
  isPublicSummary: boolean;
  autoAssignRotation: boolean;
}): Promise<MeetingActionResult> {
  try {
    const actor = await requireAdmin("/admin/meetings");
    const parsed = createMeetingSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Data jadwal rapat tidak valid.",
      };
    }

    const supabase = await createClient();
    const meetingCode = buildMeetingCode(parsed.data.meetingDate);

    const { data: createdMeeting, error: createError } = await supabase
      .from("meetings")
      .insert({
        meeting_code: meetingCode,
        title: parsed.data.title,
        description: parsed.data.description || null,
        agenda: parsed.data.agenda || null,
        meeting_date: parsed.data.meetingDate,
        start_time: parsed.data.startTime,
        end_time: parsed.data.endTime || null,
        location_type: parsed.data.locationType,
        location_detail: parsed.data.locationDetail || null,
        meeting_link: parsed.data.meetingLink || null,
        is_public_summary: parsed.data.isPublicSummary,
        status: "scheduled",
        created_by: actor.id,
      })
      .select("id, title, meeting_date")
      .single();

    if (createError || !createdMeeting) {
      return {
        success: false,
        message: `Gagal membuat jadwal rapat: ${createError?.message ?? "unknown"}`,
      };
    }

    let assignMessage = "";
    if (parsed.data.autoAssignRotation) {
      const assigned = await autoAssignMeetingRoles({
        supabase,
        meetingId: createdMeeting.id,
        meetingTitle: createdMeeting.title,
        meetingDate: createdMeeting.meeting_date,
        actorId: actor.id,
      });
      assignMessage = assigned.warning
        ? ` PJR & Notulensi ditetapkan otomatis (${assigned.warning})`
        : " PJR & Notulensi berhasil ditetapkan otomatis dari siklus rotasi.";
    }

    await recordAuditLog({
      action: "meeting.created",
      entityType: "meeting",
      entityId: createdMeeting.id,
      metadata: {
        meetingCode,
        autoAssignRotation: parsed.data.autoAssignRotation,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/meetings");
    revalidatePath("/admin/rotation");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/meetings");
    revalidatePath("/dashboard/rotation");
    revalidatePath("/meetings");

    return {
      success: true,
      message: `Rapat "${createdMeeting.title}" (${meetingCode}) berhasil dibuat.${assignMessage}`,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan saat membuat rapat.",
    };
  }
}

export async function updateMeetingStatusAction(params: {
  meetingId: string;
  status: MeetingStatus;
}): Promise<MeetingActionResult> {
  try {
    await requireAdmin("/admin/meetings");
    const supabase = await createClient();

    const { error } = await supabase
      .from("meetings")
      .update({ status: params.status })
      .eq("id", params.meetingId);

    if (error) {
      return { success: false, message: `Gagal mengubah status rapat: ${error.message}` };
    }

    // Jika rapat selesai -> tandai giliran rotasi terkait sebagai completed
    if (params.status === "completed") {
      await supabase
        .from("rotation_queue")
        .update({ status: "completed" })
        .eq("assigned_meeting_id", params.meetingId)
        .eq("status", "assigned");
    }

    // Jika rapat dibatalkan -> kembalikan giliran rotasi ke pending agar adil
    if (params.status === "cancelled") {
      await supabase
        .from("rotation_queue")
        .update({ status: "pending", assigned_meeting_id: null })
        .eq("assigned_meeting_id", params.meetingId)
        .eq("status", "assigned");
    }

    await recordAuditLog({
      action: "meeting.status_updated",
      entityType: "meeting",
      entityId: params.meetingId,
      metadata: { status: params.status },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/meetings");
    revalidatePath("/admin/rotation");
    revalidatePath("/dashboard/meetings");
    revalidatePath("/dashboard/rotation");
    revalidatePath("/meetings");

    return { success: true, message: `Status rapat diperbarui menjadi "${params.status}".` };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan.",
    };
  }
}

export async function overrideMeetingAssignmentAction(input: {
  meetingId: string;
  roleType: "pjr" | "notulen";
  memberId: string;
  overrideReason: string;
}): Promise<MeetingActionResult> {
  try {
    const actor = await requireAdmin("/admin/meetings");
    const parsed = overrideAssignmentSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Data override tidak valid.",
      };
    }

    const supabase = await createClient();

    // Cek apakah penugasan sebelumnya berasal dari antrean rotasi -> kembalikan slot lama ke pending jika masih assigned
    const { data: existing } = await supabase
      .from("meeting_assignments")
      .select("rotation_queue_id, member_id")
      .eq("meeting_id", parsed.data.meetingId)
      .eq("role_type", parsed.data.roleType)
      .maybeSingle();

    if (existing?.rotation_queue_id) {
      await supabase
        .from("rotation_queue")
        .update({ status: "pending", assigned_meeting_id: null })
        .eq("id", existing.rotation_queue_id)
        .eq("status", "assigned");
    }

    const { error } = await supabase.from("meeting_assignments").upsert(
      {
        meeting_id: parsed.data.meetingId,
        role_type: parsed.data.roleType,
        member_id: parsed.data.memberId,
        rotation_queue_id: null,
        is_manual_override: true,
        override_reason: parsed.data.overrideReason,
        assigned_by: actor.id,
        assigned_at: new Date().toISOString(),
      },
      { onConflict: "meeting_id,role_type" }
    );

    if (error) {
      return { success: false, message: `Gagal menyimpan override: ${error.message}` };
    }

    await supabase.from("notifications").insert({
      user_id: parsed.data.memberId,
      title: `Penugasan Manual (${parsed.data.roleType.toUpperCase()})`,
      body: `Anda ditetapkan sebagai ${parsed.data.roleType.toUpperCase()} melalui override Admin. Alasan: ${parsed.data.overrideReason}`,
      category: "rotation",
      action_url: "/dashboard/meetings",
    });

    await recordAuditLog({
      action: "meeting.assignment_overridden",
      entityType: "meeting_assignment",
      entityId: parsed.data.meetingId,
      metadata: {
        roleType: parsed.data.roleType,
        newMemberId: parsed.data.memberId,
        previousMemberId: existing?.member_id ?? null,
        reason: parsed.data.overrideReason,
      },
    });

    revalidatePath("/admin/meetings");
    revalidatePath("/admin/rotation");
    revalidatePath("/dashboard/meetings");
    revalidatePath("/dashboard/rotation");

    return {
      success: true,
      message: `Override ${parsed.data.roleType.toUpperCase()} berhasil disimpan.`,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan.",
    };
  }
}

export async function runAutoAssignForExistingMeetingAction(
  meetingId: string
): Promise<MeetingActionResult> {
  try {
    const actor = await requireAdmin("/admin/meetings");
    const supabase = await createClient();

    const { data: meeting, error } = await supabase
      .from("meetings")
      .select("id, title, meeting_date")
      .eq("id", meetingId)
      .single();

    if (error || !meeting) {
      return { success: false, message: "Rapat tidak ditemukan." };
    }

    const res = await autoAssignMeetingRoles({
      supabase,
      meetingId: meeting.id,
      meetingTitle: meeting.title,
      meetingDate: meeting.meeting_date,
      actorId: actor.id,
    });

    revalidatePath("/admin/meetings");
    revalidatePath("/admin/rotation");
    revalidatePath("/dashboard/meetings");
    revalidatePath("/dashboard/rotation");

    return {
      success: true,
      message: res.warning
        ? `Penugasan otomatis selesai. Catatan: ${res.warning}`
        : "PJR & Notulensi berhasil ditetapkan otomatis dari antrean rotasi.",
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menjalankan auto-assign.",
    };
  }
}