"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { recordAuditLog, requireAdmin } from "@/lib/auth/rbac";
import { saveAnnouncementSchema } from "@/lib/validations/stage5-ops";
import type { Stage5ActionResult } from "@/app/admin/minutes/actions";

export async function saveAnnouncementAction(input: {
  id?: string;
  title: string;
  content: string;
  category: "general" | "meeting" | "urgent" | "event";
  isPinned: boolean;
  isPublished: boolean;
}): Promise<Stage5ActionResult> {
  try {
    const actor = await requireAdmin("/admin/announcements");
    const parsed = saveAnnouncementSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Data pengumuman tidak valid.",
      };
    }

    const supabase = await createClient();
    const now = new Date().toISOString();

    if (parsed.data.id) {
      const { error } = await supabase
        .from("announcements")
        .update({
          title: parsed.data.title,
          content: parsed.data.content,
          category: parsed.data.category,
          is_pinned: parsed.data.isPinned,
          is_published: parsed.data.isPublished,
          updated_at: now,
        })
        .eq("id", parsed.data.id);

      if (error) {
        return {
          success: false,
          message: `Gagal memperbarui pengumuman: ${error.message}`,
        };
      }

      await recordAuditLog({
        action: "announcement.updated",
        entityType: "announcement",
        entityId: parsed.data.id,
      });
    } else {
      const { data: created, error } = await supabase
        .from("announcements")
        .insert({
          title: parsed.data.title,
          content: parsed.data.content,
          category: parsed.data.category,
          is_pinned: parsed.data.isPinned,
          is_published: parsed.data.isPublished,
          author_id: actor.id,
          published_at: now,
        })
        .select("id")
        .single();

      if (error || !created) {
        return {
          success: false,
          message: `Gagal menerbitkan pengumuman: ${error?.message ?? "unknown"}`,
        };
      }

      await recordAuditLog({
        action: "announcement.created",
        entityType: "announcement",
        entityId: created.id,
        metadata: { category: parsed.data.category, isPinned: parsed.data.isPinned },
      });
    }

    revalidatePath("/admin/announcements");
    revalidatePath("/dashboard/announcements");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: parsed.data.id
        ? "Pengumuman berhasil diperbarui."
        : "Pengumuman berhasil disimpan.",
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}

export async function toggleAnnouncementPinAction(params: {
  id: string;
  isPinned: boolean;
}): Promise<Stage5ActionResult> {
  try {
    await requireAdmin("/admin/announcements");
    const supabase = await createClient();
    const { error } = await supabase
      .from("announcements")
      .update({ is_pinned: params.isPinned, updated_at: new Date().toISOString() })
      .eq("id", params.id);

    if (error) {
      return { success: false, message: `Gagal mengubah status pin: ${error.message}` };
    }

    revalidatePath("/admin/announcements");
    revalidatePath("/dashboard/announcements");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: params.isPinned ? "Pengumuman disematkan." : "Sematkan dilepas.",
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}

export async function deleteAnnouncementAction(
  id: string
): Promise<Stage5ActionResult> {
  try {
    await requireAdmin("/admin/announcements");
    const supabase = await createClient();
    const { error } = await supabase.from("announcements").delete().eq("id", id);

    if (error) {
      return {
        success: false,
        message: `Gagal menghapus pengumuman: ${error.message}`,
      };
    }

    await recordAuditLog({
      action: "announcement.deleted",
      entityType: "announcement",
      entityId: id,
    });

    revalidatePath("/admin/announcements");
    revalidatePath("/dashboard/announcements");
    revalidatePath("/dashboard");

    return { success: true, message: "Pengumuman berhasil dihapus." };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}