"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isAdminRole, recordAuditLog } from "@/lib/auth/rbac";
import type { AppRole } from "@/types/database";

const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(6, "Kata sandi minimal 6 karakter."),
  redirectTo: z.string().optional(),
});

export interface LoginActionState {
  error?: string;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    redirectTo: formData.get("redirectTo") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data login tidak valid.",
    };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      error: "Konfigurasi NEXT_PUBLIC_SUPABASE_URL / ANON_KEY belum lengkap.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user || !data.session) {
    return {
      error: "Email atau kata sandi salah. Silakan periksa kembali.",
    };
  }

  // Kirim JWT sesi baru secara eksplisit agar pembacaan profil tidak terhambat jeda cookie Server Action
  const sessionClient = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${data.session.access_token}`,
      },
    },
  });

  const { data: profile, error: profileError } = await sessionClient
    .from("profiles")
    .select("role, is_active, full_name")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[LOGIN_PROFILE_ERROR]", {
      code: profileError.code,
      message: profileError.message,
      details: profileError.details,
      hint: profileError.hint,
      userId: data.user.id,
    });
    await supabase.auth.signOut();
    return {
      error: `Gagal membaca profil (${profileError.code}: ${profileError.message}).`,
    };
  }

  if (!profile) {
    console.error("[LOGIN_PROFILE_NOT_FOUND]", {
      userId: data.user.id,
      email: data.user.email,
    });
    await supabase.auth.signOut();
    return {
      error:
        "Baris profil tidak ditemukan atau tertahan oleh policy RLS. Pastikan ID di public.profiles cocok dengan auth.users.",
    };
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();
    return {
      error: "Akun Anda sedang dinonaktifkan. Hubungi Super Admin Glinesha.",
    };
  }

  try {
    await sessionClient.from("audit_logs").insert({
      actor_id: data.user.id,
      actor_email: data.user.email ?? null,
      action: "auth.login",
      entity_type: "profile",
      entity_id: data.user.id,
      metadata: { role: profile.role },
    });
  } catch {
    // Jangan blokir login jika pencatatan audit log gagal
  }

  const requestedRedirect = parsed.data.redirectTo;
  const isSafeRedirect =
    typeof requestedRedirect === "string" &&
    requestedRedirect.startsWith("/") &&
    !requestedRedirect.startsWith("//");

  const role = profile.role as AppRole;
  let destination = isAdminRole(role) ? "/admin" : "/dashboard";

  if (isSafeRedirect) {
    if (requestedRedirect.startsWith("/admin") && !isAdminRole(role)) {
      destination = "/dashboard";
    } else {
      destination = requestedRedirect;
    }
  }

  revalidatePath("/", "layout");
  redirect(destination);
}

export async function logoutAction() {
  await recordAuditLog({
    action: "auth.logout",
    entityType: "session",
  });

  const supabase = await createClient();
  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/login");
}