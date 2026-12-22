import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  CmsCollectionManager,
  type CmsRecord,
} from "@/components/admin/cms-collection-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = { title: "Achievements" };

async function AdminAchievementsContent() {
  await requireAdmin("/admin/achievements");
  const supabase = await createClient();
  const { data } = await supabase
    .from("achievements")
    .select("*")
    .order("year", { ascending: false })
    .order("sort_order", { ascending: true });

  return (
    <CmsCollectionManager
      table="achievements"
      pageTitle="Achievements"
      pageSubtitle="Dokumentasikan prestasi, penghargaan, dan pencapaian kolaboratif anggota GLINESHA."
      addButtonLabel="Tambah Prestasi"
      titleKey="title"
      subtitleKey="description"
      badgeKey="year"
      metaKey="organizer"
      imageKey="image_url"
      items={(data ?? []) as CmsRecord[]}
      fields={[
        { name: "title", label: "Judul Prestasi / Penghargaan", type: "text", required: true, placeholder: "Juara 1 Hackathon Nasional" },
        { name: "year", label: "Tahun", type: "text", required: true, placeholder: "2026" },
        { name: "category", label: "Kategori", type: "text", placeholder: "Kompetisi / Publikasi / Proyek" },
        { name: "organizer", label: "Penyelenggara", type: "text", placeholder: "Nama instansi penyelenggara" },
        { name: "recipient", label: "Peraih / Tim", type: "text", placeholder: "Tim GLINESHA" },
        { name: "image_url", label: "URL Foto Dokumentasi (Opsional)", type: "url", placeholder: "https://..." },
        { name: "description", label: "Deskripsi Pencapaian", type: "textarea", placeholder: "Ringkasan karya atau kontribusi..." },
        { name: "sort_order", label: "Urutan Tampil", type: "number", defaultValue: 0 },
        { name: "is_published", label: "Terbitkan ke website publik", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

export default function AdminAchievementsPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminAchievementsContent />
    </Suspense>
  );
}