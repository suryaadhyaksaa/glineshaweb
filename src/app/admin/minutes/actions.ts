"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isAdminRole, recordAuditLog, requireActiveMember } from "@/lib/auth/rbac";
import { saveMinuteSchema } from "@/lib/validations/stage5-ops";

export interface Stage5ActionResult {
  success: boolean;
  message: string;
}

export async function saveMeetingMinuteAction(input: {
  meetingId: string;
  summary: string;
  discussionPoints?: string;
  decisions?: string;
  nextSteps?: string;
  status: "draft" | "published";
}): Promise<Stage5ActionResult> {
  try {
    const actor = await requireActiveMember("/dashboard/minutes");
    const parsed = saveMinuteSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Data notulensi tidak valid.",
      };
    }

    const supabase = await createClient();

    // Verifikasi hak tulis: Admin atau petugas PJR/Notulensi rapat ini
    if (!isAdminRole(actor.role)) {
      const { data: assignment } = await supabase
        .from("meeting_assignments")
        .select("id")
        .eq("meeting_id", parsed.data.meetingId)
        .eq("member_id", actor.id)
        .in("role_type", ["pjr", "notulen"])
        .maybeSingle();

      if (!assignment) {
        return {
          success: false,
          message:
            "Hanya Admin, PJR, atau petugas Notulensi rapat ini yang berhak menyimpan notulensi.",
        };
      }
    }

    const now = new Date().toISOString();
    const { data: existing } = await supabase
      .from("meeting_minutes")
      .select("id, author_id")
      .eq("meeting_id", parsed.data.meetingId)
      .maybeSingle();

    const payload = {
      meeting_id: parsed.data.meetingId,
      summary: parsed.data.summary,
      discussion_points: parsed.data.discussionPoints || null,
      decisions: parsed.data.decisions || null,
      next_steps: parsed.data.nextSteps || null,
      status: parsed.data.status,
      author_id: existing?.author_id ?? actor.id,
      updated_by: actor.id,
      published_at: parsed.data.status === "published" ? now : null,
      updated_at: now,
    };

    const { error } = await supabase
      .from("meeting_minutes")
      .upsert(payload, { onConflict: "meeting_id" });

    if (error) {
      return {
        success: false,
        message: `Gagal menyimpan notulensi: ${error.message}`,
      };
    }

    await recordAuditLog({
      action: "minutes.saved",
      entityType: "meeting_minutes",
      entityId: parsed.data.meetingId,
      metadata: { status: parsed.data.status, editor: actor.email },
    });

    revalidatePath("/admin/minutes");
    revalidatePath("/dashboard/minutes");
    revalidatePath("/dashboard");

    return {
      success: true,
      message:
        parsed.data.status === "published"
          ? "Notulensi berhasil diterbitkan untuk seluruh anggota internal."
          : "Draft notulensi berhasil disimpan.",
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}