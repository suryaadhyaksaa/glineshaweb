"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  isAdminRole,
  recordAuditLog,
  requireActiveMember,
  requireAdmin,
} from "@/lib/auth/rbac";
import {
  createTaskSchema,
  updateTaskStatusSchema,
} from "@/lib/validations/stage5-ops";
import type { Stage5ActionResult } from "@/app/admin/minutes/actions";

export async function createTaskAction(input: {
  meetingId?: string | null;
  title: string;
  description?: string;
  assigneeId: string;
  dueDate?: string;
  priority: "low" | "medium" | "high";
}): Promise<Stage5ActionResult> {
  try {
    const actor = await requireAdmin("/admin/tasks");
    const parsed = createTaskSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Data tugas tidak valid.",
      };
    }

    const supabase = await createClient();
    const { data: created, error } = await supabase
      .from("meeting_tasks")
      .insert({
        meeting_id: parsed.data.meetingId || null,
        title: parsed.data.title,
        description: parsed.data.description || null,
        assignee_id: parsed.data.assigneeId,
        due_date: parsed.data.dueDate || null,
        priority: parsed.data.priority,
        status: "todo",
        created_by: actor.id,
      })
      .select("id, title")
      .single();

    if (error || !created) {
      return {
        success: false,
        message: `Gagal membuat tugas: ${error?.message ?? "unknown"}`,
      };
    }

    // Kirim notifikasi internal ke penerima tugas
    await supabase.from("notifications").insert({
      user_id: parsed.data.assigneeId,
      title: "Tugas Tindak Lanjut Baru",
      body: `Anda menerima tugas "${created.title}"${
        parsed.data.dueDate ? ` (tenggat ${parsed.data.dueDate})` : ""
      }.`,
      category: "task",
      action_url: "/dashboard/tasks",
    });

    await recordAuditLog({
      action: "task.created",
      entityType: "meeting_task",
      entityId: created.id,
      metadata: {
        assigneeId: parsed.data.assigneeId,
        priority: parsed.data.priority,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/tasks");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/tasks");

    return {
      success: true,
      message: `Tugas "${created.title}" berhasil ditugaskan.`,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}

export async function updateTaskStatusAction(input: {
  taskId: string;
  status: "todo" | "in_progress" | "done" | "blocked";
}): Promise<Stage5ActionResult> {
  try {
    const actor = await requireActiveMember("/dashboard/tasks");
    const parsed = updateTaskStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, message: "Status tugas tidak valid." };
    }

    const supabase = await createClient();
    const { data: existing } = await supabase
      .from("meeting_tasks")
      .select("id, assignee_id, created_by")
      .eq("id", parsed.data.taskId)
      .maybeSingle();

    if (!existing) {
      return { success: false, message: "Tugas tidak ditemukan." };
    }

    if (
      !isAdminRole(actor.role) &&
      existing.assignee_id !== actor.id &&
      existing.created_by !== actor.id
    ) {
      return {
        success: false,
        message: "Anda hanya dapat memperbarui status tugas milik Anda sendiri.",
      };
    }

    const now = new Date().toISOString();
    const { error } = await supabase
      .from("meeting_tasks")
      .update({
        status: parsed.data.status,
        completed_at: parsed.data.status === "done" ? now : null,
        updated_at: now,
      })
      .eq("id", parsed.data.taskId);

    if (error) {
      return {
        success: false,
        message: `Gagal memperbarui status tugas: ${error.message}`,
      };
    }

    await recordAuditLog({
      action: "task.status_updated",
      entityType: "meeting_task",
      entityId: parsed.data.taskId,
      metadata: { status: parsed.data.status },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/tasks");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/tasks");

    return { success: true, message: "Status tugas diperbarui." };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}

export async function deleteTaskAction(taskId: string): Promise<Stage5ActionResult> {
  try {
    await requireAdmin("/admin/tasks");
    const supabase = await createClient();
    const { error } = await supabase
      .from("meeting_tasks")
      .delete()
      .eq("id", taskId);

    if (error) {
      return { success: false, message: `Gagal menghapus tugas: ${error.message}` };
    }

    await recordAuditLog({
      action: "task.deleted",
      entityType: "meeting_task",
      entityId: taskId,
    });

    revalidatePath("/admin");
    revalidatePath("/admin/tasks");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/tasks");

    return { success: true, message: "Tugas berhasil dihapus." };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}