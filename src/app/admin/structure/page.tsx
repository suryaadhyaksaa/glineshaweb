import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  CmsCollectionManager,
  type CmsRecord,
} from "@/components/admin/cms-collection-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = { title: "Organization Structure" };

async function AdminStructureContent() {
  await requireAdmin("/admin/structure");
  const supabase = await createClient();
  const { data } = await supabase
    .from("organization_structure")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <CmsCollectionManager
      table="organization_structure"
      pageTitle="Organization Structure"
      pageSubtitle="Kelola daftar pengurus, divisi, dan profil tim inti GLINESHA yang tampil di halaman publik."
      addButtonLabel="Tambah Pengurus"
      titleKey="full_name"
      subtitleKey="bio"
      badgeKey="division"
      metaKey="position"
      imageKey="photo_url"
      items={(data ?? []) as CmsRecord[]}
      fields={[
        { name: "full_name", label: "Nama Lengkap", type: "text", required: true, placeholder: "Nama Pengurus" },
        { name: "position", label: "Jabatan", type: "text", required: true, placeholder: "Ketua Umum / Koordinator Riset" },
        { name: "division", label: "Divisi", type: "text", placeholder: "Pengurus Inti / Teknologi / Kreatif" },
        { name: "period", label: "Periode Kepengurusan", type: "text", placeholder: "2025–2026" },
        { name: "photo_url", label: "URL Foto Profil (Opsional)", type: "url", placeholder: "https://..." },
        { name: "bio", label: "Bio Singkat", type: "textarea", placeholder: "Peran dan fokus kontribusi di komunitas..." },
        { name: "sort_order", label: "Urutan Tampil", type: "number", defaultValue: 0 },
        { name: "is_published", label: "Terbitkan ke website publik", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

export default function AdminStructurePage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminStructureContent />
    </Suspense>
  );
}