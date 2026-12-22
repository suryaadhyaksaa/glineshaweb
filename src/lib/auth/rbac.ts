import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppRole, UserProfile } from "@/types/database";

const ROLE_WEIGHT: Record<AppRole, number> = {
  member: 1,
  admin: 2,
  super_admin: 3,
};

export function hasMinimumRole(userRole: AppRole, requiredRole: AppRole): boolean {
  return ROLE_WEIGHT[userRole] >= ROLE_WEIGHT[requiredRole];
}

export function isAdminRole(role: AppRole): boolean {
  return role === "admin" || role === "super_admin";
}

export async function getCurrentSessionProfile(): Promise<UserProfile | null> {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return null;
  }

  return profile as UserProfile;
}

export async function requireActiveMember(redirectTo = "/dashboard"): Promise<UserProfile> {
  const profile = await getCurrentSessionProfile();

  if (!profile) {
    redirect(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
  }

  if (!profile.is_active) {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login?error=inactive");
  }

  return profile;
}

export async function requireAdmin(redirectTo = "/admin"): Promise<UserProfile> {
  const profile = await requireActiveMember(redirectTo);

  if (!isAdminRole(profile.role)) {
    redirect("/dashboard?error=forbidden");
  }

  return profile;
}

export async function requireSuperAdmin(redirectTo = "/admin"): Promise<UserProfile> {
  const profile = await requireActiveMember(redirectTo);

  if (profile.role !== "super_admin") {
    redirect("/admin?error=super_admin_only");
  }

  return profile;
}

export async function recordAuditLog(params: {
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      actor_email: user.email ?? null,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Jangan memblokir aksi utama jika pencatatan audit log mengalami kendala jaringan
  }
}