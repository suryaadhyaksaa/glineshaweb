"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isAdminRole, recordAuditLog, requireActiveMember } from "@/lib/auth/rbac";
import { attendanceBatchSchema } from "@/lib/validations/stage5-ops";
import type { Stage5ActionResult } from "@/app/admin/minutes/actions";

export async function saveAttendanceBatchAction(input: {
  meetingId: string;
  records: {
    memberId: string;
    status: "present" | "late" | "excused" | "absent";
    notes?: string;
  }[];
}): Promise<Stage5ActionResult> {
  try {
    const actor = await requireActiveMember("/admin/attendance");
    const parsed = attendanceBatchSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Data absensi tidak valid.",
      };
    }

    const supabase = await createClient();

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
          message: "Hanya Admin atau petugas rapat yang dapat menyimpan absensi.",
        };
      }
    }

    const now = new Date().toISOString();
    const rows = parsed.data.records.map((rec) => ({
      meeting_id: parsed.data.meetingId,
      member_id: rec.memberId,
      status: rec.status,
      notes: rec.notes || null,
      recorded_by: actor.id,
      recorded_at: now,
      updated_at: now,
    }));

    const { error } = await supabase
      .from("meeting_attendance")
      .upsert(rows, { onConflict: "meeting_id,member_id" });

    if (error) {
      return {
        success: false,
        message: `Gagal menyimpan absensi: ${error.message}`,
      };
    }

    await recordAuditLog({
      action: "attendance.recorded",
      entityType: "meeting_attendance",
      entityId: parsed.data.meetingId,
      metadata: { count: rows.length, recordedBy: actor.email },
    });

    revalidatePath("/admin/attendance");
    revalidatePath("/dashboard/attendance");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: `Absensi untuk ${rows.length} anggota berhasil disimpan.`,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}