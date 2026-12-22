"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveMember } from "@/lib/auth/rbac";

const memberProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter.").max(120),
  position: z.string().trim().min(2, "Jabatan / peran minimal 2 karakter.").max(100),
  division: z.string().trim().max(100).optional().or(z.literal("")),
  period: z.string().trim().max(40).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
  avatarUrl: z
    .string()
    .trim()
    .url("URL foto harus diawali https:// atau http://")
    .optional()
    .or(z.literal("")),
  includeInRotation: z.boolean(),
  showInPublicStructure: z.boolean(),
});

export interface SaveProfileResult {
  success: boolean;
  message: string;
}

export async function saveMyProfileAction(input: {
  fullName: string;
  position: string;
  division?: string;
  period?: string;
  phone?: string;
  bio?: string;
  avatarUrl?: string;
  includeInRotation: boolean;
  showInPublicStructure: boolean;
}): Promise<SaveProfileResult> {
  try {
    await requireActiveMember("/dashboard/profile");

    const parsed = memberProfileSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Data profil tidak valid.",
      };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.rpc("sync_member_self_profile", {
      p_full_name: parsed.data.fullName,
      p_position: parsed.data.position,
      p_division: parsed.data.division || null,
      p_period: parsed.data.period || null,
      p_phone: parsed.data.phone || null,
      p_bio: parsed.data.bio || null,
      p_avatar_url: parsed.data.avatarUrl || null,
      p_include_in_rotation: parsed.data.includeInRotation,
      p_show_in_public_structure: parsed.data.showInPublicStructure,
    });

    if (error) {
      return {
        success: false,
        message: `Gagal menyinkronkan profil: ${error.message}`,
      };
    }

    // Revalidate seluruh area Member, Admin, dan Website Publik
    const pathsToRevalidate = [
      "/",
      "/about",
      "/structure",
      "/dashboard",
      "/dashboard/profile",
      "/dashboard/rotation",
      "/admin",
      "/admin/members",
      "/admin/structure",
      "/admin/rotation",
      "/admin/audit-logs",
    ];

    for (const p of pathsToRevalidate) {
      revalidatePath(p);
    }

    const addedCount = Number(
      (data as { rotation_cycles_added?: number } | null)
        ?.rotation_cycles_added ?? 0
    );

    const rotationNote =
      addedCount > 0
        ? ` Anda juga otomatis dimasukkan ke ${addedCount} siklus rotasi aktif.`
        : "";

    return {
      success: true,
      message: `Data diri tersimpan & tersinkron ke Admin, Struktur Organisasi Publik, dan Rotasi.${rotationNote}`,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}