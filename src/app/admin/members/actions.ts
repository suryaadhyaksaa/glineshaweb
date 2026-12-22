"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordAuditLog, requireSuperAdmin } from "@/lib/auth/rbac";
import { createMemberSchema, updateMemberSchema } from "@/lib/validations/admin-ops";

export interface ActionResponse {
  success: boolean;
  message: string;
}

function parseExpertise(text?: string): string[] {
  if (!text) return [];
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function createMemberAction(input: {
  email: string;
  password: string;
  fullName: string;
  nickname?: string;
  role: "super_admin" | "admin" | "member";
  memberNumber?: number | null;
  phone?: string;
  expertiseText?: string;
  bio?: string;
  includeInRotation: boolean;
  isPublic: boolean;
}): Promise<ActionResponse> {
  try {
    const actor = await requireSuperAdmin("/admin/members");
    const parsed = createMemberSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Data anggota tidak valid.",
      };
    }

    const adminClient = createAdminClient();
    const { data: createdAuth, error: authError } =
      await adminClient.auth.admin.createUser({
        email: parsed.data.email,
        password: parsed.data.password,
        email_confirm: true,
        user_metadata: {
          full_name: parsed.data.fullName,
          role: parsed.data.role,
        },
      });

    if (authError || !createdAuth.user) {
      return {
        success: false,
        message: authError?.message ?? "Gagal membuat akun auth anggota.",
      };
    }

    const { error: profileError } = await adminClient.from("profiles").upsert(
      {
        id: createdAuth.user.id,
        email: parsed.data.email,
        full_name: parsed.data.fullName,
        nickname: parsed.data.nickname || null,
        role: parsed.data.role,
        member_number: parsed.data.memberNumber ?? null,
        phone: parsed.data.phone || null,
        expertise: parseExpertise(parsed.data.expertiseText),
        bio: parsed.data.bio || null,
        include_in_rotation: parsed.data.includeInRotation,
        is_public: parsed.data.isPublic,
        is_active: true,
      },
      { onConflict: "id" }
    );

    if (profileError) {
      return {
        success: false,
        message: `Akun terbuat, tetapi gagal melengkapi profil: ${profileError.message}`,
      };
    }

    await recordAuditLog({
      action: "member.created",
      entityType: "profile",
      entityId: createdAuth.user.id,
      metadata: {
        createdBy: actor.email,
        targetEmail: parsed.data.email,
        role: parsed.data.role,
        memberNumber: parsed.data.memberNumber ?? null,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/members");
    revalidatePath("/members");

    return {
      success: true,
      message: `Anggota "${parsed.data.fullName}" berhasil ditambahkan dan dapat langsung login.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return { success: false, message };
  }
}

export async function updateMemberAction(input: {
  id: string;
  fullName: string;
  nickname?: string;
  role: "super_admin" | "admin" | "member";
  memberNumber?: number | null;
  phone?: string;
  expertiseText?: string;
  bio?: string;
  isActive: boolean;
  includeInRotation: boolean;
  isPublic: boolean;
}): Promise<ActionResponse> {
  try {
    const actor = await requireSuperAdmin("/admin/members");
    const parsed = updateMemberSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid.",
      };
    }

    // Mencegah Super Admin menonaktifkan atau menurunkan perannya sendiri secara tidak sengaja
    if (parsed.data.id === actor.id && (!parsed.data.isActive || parsed.data.role !== "super_admin")) {
      return {
        success: false,
        message: "Anda tidak dapat menonaktifkan atau menurunkan peran Super Admin milik Anda sendiri.",
      };
    }

    const adminClient = createAdminClient();
    const { error } = await adminClient
      .from("profiles")
      .update({
        full_name: parsed.data.fullName,
        nickname: parsed.data.nickname || null,
        role: parsed.data.role,
        member_number: parsed.data.memberNumber ?? null,
        phone: parsed.data.phone || null,
        expertise: parseExpertise(parsed.data.expertiseText),
        bio: parsed.data.bio || null,
        is_active: parsed.data.isActive,
        include_in_rotation: parsed.data.includeInRotation,
        is_public: parsed.data.isPublic,
      })
      .eq("id", parsed.data.id);

    if (error) {
      return { success: false, message: `Gagal menyimpan perubahan: ${error.message}` };
    }

    await recordAuditLog({
      action: "member.updated",
      entityType: "profile",
      entityId: parsed.data.id,
      metadata: {
        role: parsed.data.role,
        isActive: parsed.data.isActive,
        includeInRotation: parsed.data.includeInRotation,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/members");
    revalidatePath("/admin/rotation");
    revalidatePath("/members");

    return {
      success: true,
      message: `Data anggota "${parsed.data.fullName}" berhasil diperbarui.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return { success: false, message };
  }
}