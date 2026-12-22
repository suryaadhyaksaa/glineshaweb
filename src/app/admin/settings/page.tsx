import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import { SettingsManager } from "@/components/admin/settings-manager";
import type { SiteSettingsValues } from "@/app/admin/cms-actions";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = { title: "Site Settings" };

const DEFAULT_SETTINGS: SiteSettingsValues = {
  community_name: "GLINESHA",
  tagline: "Kolaborasi, Riset, dan Karya Digital Berdampak",
  about_short:
    "GLINESHA adalah komunitas kolaboratif multidisiplin yang berfokus pada pengembangan talenta, proyek digital, dan pembelajaran berkelanjutan.",
  vision:
    "Menjadi komunitas digital yang produktif, solid, dan menghasilkan karya teknologi serta kreatif bernilai tinggi.",
  mission:
    "1. Membangun ekosistem belajar bersama.\n2. Mengembangkan proyek dan layanan digital profesional.\n3. Menjaga tata kelola internal yang transparan dan adil.",
  email: "hello@glinesha.org",
  phone: "+62 812-0000-0000",
  address: "Bandar Lampung, Indonesia",
  instagram_url: "",
  linkedin_url: "",
  github_url: "",
  youtube_url: "",
};

async function AdminSettingsContent() {
  await requireAdmin("/admin/settings");
  const supabase = await createClient();

  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "general")
    .maybeSingle();

  const merged: SiteSettingsValues = {
    ...DEFAULT_SETTINGS,
    ...((data?.value as Partial<SiteSettingsValues> | null) ?? {}),
  };

  return <SettingsManager initialValues={merged} />;
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminSettingsContent />
    </Suspense>
  );
}