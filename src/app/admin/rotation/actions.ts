"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { recordAuditLog, requireAdmin } from "@/lib/auth/rbac";
import { createNewRotationCycle } from "@/services/rotation.service";
import type { RotationQueueStatus, RotationRoleType } from "@/types/database";

export interface RotationActionResult {
  success: boolean;
  message: string;
}

export async function generateRotationCycleAction(
  roleType: RotationRoleType
): Promise<RotationActionResult> {
  try {
    const actor = await requireAdmin("/admin/rotation");
    const supabase = await createClient();

    const result = await createNewRotationCycle(supabase, roleType, actor.id);

    await recordAuditLog({
      action: "rotation.cycle_generated",
      entityType: "rotation_cycle",
      entityId: result.cycleId,
      metadata: {
        roleType,
        cycleNumber: result.cycleNumber,
        memberCount: result.memberCount,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/rotation");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/rotation");

    return {
      success: true,
      message: `Siklus ${roleType.toUpperCase()} #${result.cycleNumber} berhasil diacak untuk ${result.memberCount} anggota aktif.`,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal membuat siklus rotasi.",
    };
  }
}

export async function updateQueueStatusAction(params: {
  queueId: string;
  status: RotationQueueStatus;
  notes?: string;
}): Promise<RotationActionResult> {
  try {
    await requireAdmin("/admin/rotation");
    const supabase = await createClient();

    const { error } = await supabase
      .from("rotation_queue")
      .update({
        status: params.status,
        notes: params.notes?.trim() || null,
      })
      .eq("id", params.queueId);

    if (error) {
      return { success: false, message: `Gagal memperbarui status antrean: ${error.message}` };
    }

    await recordAuditLog({
      action: "rotation.queue_status_updated",
      entityType: "rotation_queue",
      entityId: params.queueId,
      metadata: { status: params.status, notes: params.notes ?? null },
    });

    revalidatePath("/admin/rotation");
    revalidatePath("/dashboard/rotation");

    return { success: true, message: "Status antrean rotasi diperbarui." };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan.",
    };
  }
}