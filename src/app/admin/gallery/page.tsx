import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  CmsCollectionManager,
  type CmsRecord,
} from "@/components/admin/cms-collection-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = { title: "Gallery" };

async function AdminGalleryContent() {
  await requireAdmin("/admin/gallery");
  const supabase = await createClient();
  const { data } = await supabase
    .from("gallery_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("taken_at", { ascending: false, nullsFirst: false });

  return (
    <CmsCollectionManager
      table="gallery_items"
      pageTitle="Gallery"
      pageSubtitle="Kelola dokumentasi foto kegiatan, workshop, dan kebersamaan komunitas GLINESHA."
      addButtonLabel="Tambah Foto Galeri"
      titleKey="title"
      subtitleKey="caption"
      badgeKey="category"
      metaKey="taken_at"
      imageKey="image_url"
      items={(data ?? []) as CmsRecord[]}
      fields={[
        { name: "title", label: "Judul Foto", type: "text", required: true, placeholder: "Dokumentasi Workshop Batch #1" },
        { name: "category", label: "Kategori Album", type: "text", placeholder: "Kegiatan / Workshop / Rapat / Tim" },
        { name: "image_url", label: "URL Gambar", type: "url", required: true, placeholder: "https://..." },
        { name: "taken_at", label: "Tanggal Pengambilan", type: "date" },
        { name: "caption", label: "Keterangan Foto", type: "textarea", placeholder: "Deskripsi singkat momen..." },
        { name: "sort_order", label: "Urutan Tampil", type: "number", defaultValue: 0 },
        { name: "is_published", label: "Terbitkan ke website publik", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

export default function AdminGalleryPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminGalleryContent />
    </Suspense>
  );
}