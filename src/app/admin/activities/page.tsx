import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  CmsCollectionManager,
  type CmsRecord,
} from "@/components/admin/cms-collection-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = { title: "Activities" };

async function AdminActivitiesContent() {
  await requireAdmin("/admin/activities");
  const supabase = await createClient();
  const { data } = await supabase
    .from("activities")
    .select("*")
    .order("event_date", { ascending: false, nullsFirst: false });

  return (
    <CmsCollectionManager
      table="activities"
      pageTitle="Activities"
      pageSubtitle="Kelola berita kegiatan, workshop, meetup, dan agenda publik GLINESHA."
      addButtonLabel="Tambah Kegiatan"
      titleKey="title"
      subtitleKey="summary"
      badgeKey="category"
      metaKey="event_date"
      imageKey="cover_image_url"
      items={(data ?? []) as CmsRecord[]}
      fields={[
        { name: "title", label: "Nama Kegiatan", type: "text", required: true, placeholder: "Workshop UI/UX & Design System" },
        { name: "category", label: "Kategori", type: "text", placeholder: "Workshop / Meetup / Kolaborasi" },
        { name: "event_date", label: "Tanggal Kegiatan", type: "date" },
        { name: "location", label: "Lokasi", type: "text", placeholder: "Bandar Lampung / Online via Zoom" },
        {
          name: "status",
          label: "Status Kegiatan",
          type: "select",
          options: [
            { value: "upcoming", label: "Akan Datang" },
            { value: "completed", label: "Terlaksana" },
          ],
          defaultValue: "upcoming",
        },
        { name: "cover_image_url", label: "URL Gambar Sampul (Opsional)", type: "url", placeholder: "https://..." },
        { name: "summary", label: "Ringkasan Singkat", type: "textarea", placeholder: "Ringkasan untuk kartu kegiatan..." },
        { name: "content", label: "Liputan / Detail Lengkap", type: "textarea", placeholder: "Uraian lengkap rangkaian kegiatan..." },
        { name: "is_published", label: "Terbitkan ke website publik", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

export default function AdminActivitiesPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminActivitiesContent />
    </Suspense>
  );
}