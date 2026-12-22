import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  CmsCollectionManager,
  type CmsRecord,
} from "@/components/admin/cms-collection-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = { title: "Community History" };

async function AdminHistoryContent() {
  await requireAdmin("/admin/history");
  const supabase = await createClient();
  const { data } = await supabase
    .from("community_history")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("year", { ascending: true });

  return (
    <CmsCollectionManager
      table="community_history"
      pageTitle="Community History"
      pageSubtitle="Kelola lini masa dan tonggak sejarah berdirinya komunitas GLINESHA."
      addButtonLabel="Tambah Milestone"
      titleKey="title"
      subtitleKey="description"
      badgeKey="year"
      metaKey="milestone_date"
      items={(data ?? []) as CmsRecord[]}
      fields={[
        { name: "year", label: "Tahun", type: "text", required: true, placeholder: "2024" },
        { name: "title", label: "Judul Tonggak Sejarah", type: "text", required: true, placeholder: "Inisiasi Komunitas GLINESHA" },
        { name: "milestone_date", label: "Tanggal Spesifik (Opsional)", type: "date" },
        { name: "description", label: "Deskripsi", type: "textarea", placeholder: "Ceritakan peristiwa penting ini..." },
        { name: "sort_order", label: "Urutan Tampil", type: "number", defaultValue: 0 },
        { name: "is_published", label: "Terbitkan ke website publik", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

export default function AdminHistoryPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminHistoryContent />
    </Suspense>
  );
}