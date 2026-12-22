"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { recordAuditLog, requireAdmin } from "@/lib/auth/rbac";

export type CmsTableName =
  | "community_history"
  | "organization_structure"
  | "services"
  | "learning_programs"
  | "achievements"
  | "activities"
  | "gallery_items";

export interface CmsActionResult {
  success: boolean;
  message: string;
}

const TABLE_CONFIG: Record<
  CmsTableName,
  {
    adminPath: string;
    publicPaths: string[];
    allowedColumns: string[];
    dateColumns: string[];
    numberColumns: string[];
    booleanColumns: string[];
    hasSlug?: boolean;
  }
> = {
  community_history: {
    adminPath: "/admin/history",
    publicPaths: ["/", "/about", "/history"],
    allowedColumns: [
      "year",
      "title",
      "description",
      "milestone_date",
      "sort_order",
      "is_published",
    ],
    dateColumns: ["milestone_date"],
    numberColumns: ["sort_order"],
    booleanColumns: ["is_published"],
  },
  organization_structure: {
    adminPath: "/admin/structure",
    publicPaths: ["/", "/about", "/structure"],
    allowedColumns: [
      "full_name",
      "position",
      "division",
      "period",
      "bio",
      "photo_url",
      "sort_order",
      "is_published",
    ],
    dateColumns: [],
    numberColumns: ["sort_order"],
    booleanColumns: ["is_published"],
  },
  services: {
    adminPath: "/admin/services",
    publicPaths: ["/", "/services"],
    allowedColumns: [
      "slug",
      "title",
      "category",
      "short_description",
      "description",
      "price_label",
      "sort_order",
      "is_featured",
      "is_published",
    ],
    dateColumns: [],
    numberColumns: ["sort_order"],
    booleanColumns: ["is_featured", "is_published"],
    hasSlug: true,
  },
  learning_programs: {
    adminPath: "/admin/learning",
    publicPaths: ["/", "/learning"],
    allowedColumns: [
      "slug",
      "title",
      "category",
      "level",
      "schedule_info",
      "mentor_name",
      "description",
      "status",
      "sort_order",
      "is_published",
    ],
    dateColumns: [],
    numberColumns: ["sort_order"],
    booleanColumns: ["is_published"],
    hasSlug: true,
  },
  achievements: {
    adminPath: "/admin/achievements",
    publicPaths: ["/", "/achievements"],
    allowedColumns: [
      "year",
      "title",
      "category",
      "organizer",
      "recipient",
      "description",
      "image_url",
      "sort_order",
      "is_published",
    ],
    dateColumns: [],
    numberColumns: ["sort_order"],
    booleanColumns: ["is_published"],
  },
  activities: {
    adminPath: "/admin/activities",
    publicPaths: ["/", "/activities"],
    allowedColumns: [
      "slug",
      "title",
      "category",
      "event_date",
      "location",
      "summary",
      "content",
      "cover_image_url",
      "status",
      "is_published",
    ],
    dateColumns: ["event_date"],
    numberColumns: [],
    booleanColumns: ["is_published"],
    hasSlug: true,
  },
  gallery_items: {
    adminPath: "/admin/gallery",
    publicPaths: ["/", "/gallery"],
    allowedColumns: [
      "title",
      "category",
      "image_url",
      "caption",
      "taken_at",
      "sort_order",
      "is_published",
    ],
    dateColumns: ["taken_at"],
    numberColumns: ["sort_order"],
    booleanColumns: ["is_published"],
  },
};

function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || "item"}-${suffix}`;
}

export async function saveCmsItemAction(params: {
  table: CmsTableName;
  id?: string;
  values: Record<string, string | number | boolean | null | undefined>;
}): Promise<CmsActionResult> {
  try {
    const config = TABLE_CONFIG[params.table];
    if (!config) {
      return { success: false, message: "Tabel CMS tidak dikenali." };
    }

    await requireAdmin(config.adminPath);
    const supabase = await createClient();

    const payload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    for (const col of config.allowedColumns) {
      if (!(col in params.values)) continue;
      const raw = params.values[col];

      if (config.booleanColumns.includes(col)) {
        payload[col] = Boolean(raw);
      } else if (config.numberColumns.includes(col)) {
        const parsedNum = Number(raw);
        payload[col] = Number.isFinite(parsedNum) ? parsedNum : 0;
      } else if (config.dateColumns.includes(col)) {
        const str = typeof raw === "string" ? raw.trim() : "";
        payload[col] = str.length > 0 ? str : null;
      } else {
        const str =
          typeof raw === "string"
            ? raw.trim()
            : raw === null || raw === undefined
            ? ""
            : String(raw).trim();
        payload[col] = str.length > 0 ? str : null;
      }
    }

    // Auto-generate slug pada saat create bila tabel membutuhkan slug
    if (config.hasSlug && !params.id && !payload.slug) {
      const titleSource = String(payload.title ?? "item");
      payload.slug = slugify(titleSource);
    }

    if (params.id) {
      const { error } = await supabase
        .from(params.table)
        .update(payload)
        .eq("id", params.id);

      if (error) {
        return {
          success: false,
          message: `Gagal memperbarui data: ${error.message}`,
        };
      }

      await recordAuditLog({
        action: `cms.${params.table}.updated`,
        entityType: params.table,
        entityId: params.id,
      });
    } else {
      const { data: created, error } = await supabase
        .from(params.table)
        .insert(payload)
        .select("id")
        .single();

      if (error || !created) {
        return {
          success: false,
          message: `Gagal menambahkan data: ${error?.message ?? "unknown"}`,
        };
      }

      await recordAuditLog({
        action: `cms.${params.table}.created`,
        entityType: params.table,
        entityId: created.id,
      });
    }

    revalidatePath(config.adminPath);
    for (const pub of config.publicPaths) {
      revalidatePath(pub);
    }

    return {
      success: true,
      message: params.id
        ? "Perubahan berhasil disimpan."
        : "Data baru berhasil ditambahkan.",
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}

export async function toggleCmsPublishAction(params: {
  table: CmsTableName;
  id: string;
  isPublished: boolean;
}): Promise<CmsActionResult> {
  try {
    const config = TABLE_CONFIG[params.table];
    if (!config) {
      return { success: false, message: "Tabel CMS tidak dikenali." };
    }

    await requireAdmin(config.adminPath);
    const supabase = await createClient();

    const { error } = await supabase
      .from(params.table)
      .update({
        is_published: params.isPublished,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.id);

    if (error) {
      return {
        success: false,
        message: `Gagal mengubah status publikasi: ${error.message}`,
      };
    }

    await recordAuditLog({
      action: `cms.${params.table}.publish_toggled`,
      entityType: params.table,
      entityId: params.id,
      metadata: { isPublished: params.isPublished },
    });

    revalidatePath(config.adminPath);
    for (const pub of config.publicPaths) {
      revalidatePath(pub);
    }

    return {
      success: true,
      message: params.isPublished
        ? "Konten diterbitkan ke website publik."
        : "Konten dipindahkan ke Draft.",
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}

export async function deleteCmsItemAction(params: {
  table: CmsTableName;
  id: string;
}): Promise<CmsActionResult> {
  try {
    const config = TABLE_CONFIG[params.table];
    if (!config) {
      return { success: false, message: "Tabel CMS tidak dikenali." };
    }

    await requireAdmin(config.adminPath);
    const supabase = await createClient();

    const { error } = await supabase
      .from(params.table)
      .delete()
      .eq("id", params.id);

    if (error) {
      return {
        success: false,
        message: `Gagal menghapus data: ${error.message}`,
      };
    }

    await recordAuditLog({
      action: `cms.${params.table}.deleted`,
      entityType: params.table,
      entityId: params.id,
    });

    revalidatePath(config.adminPath);
    for (const pub of config.publicPaths) {
      revalidatePath(pub);
    }

    return { success: true, message: "Data berhasil dihapus." };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}

export interface SiteSettingsValues {
  community_name: string;
  tagline: string;
  about_short: string;
  vision: string;
  mission: string;
  email: string;
  phone: string;
  address: string;
  instagram_url: string;
  linkedin_url: string;
  github_url: string;
  youtube_url: string;
}

export async function saveSiteSettingsAction(
  values: SiteSettingsValues
): Promise<CmsActionResult> {
  try {
    const actor = await requireAdmin("/admin/settings");
    const supabase = await createClient();

    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "general",
        value: values,
        updated_by: actor.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (error) {
      return {
        success: false,
        message: `Gagal menyimpan pengaturan: ${error.message}`,
      };
    }

    await recordAuditLog({
      action: "settings.general.updated",
      entityType: "site_settings",
      entityId: "general",
      metadata: { updatedBy: actor.email },
    });

    revalidatePath("/admin/settings");
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");

    return {
      success: true,
      message: "Pengaturan website GLINESHA berhasil disimpan.",
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Terjadi kesalahan server.",
    };
  }
}