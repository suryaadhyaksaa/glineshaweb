import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  CmsCollectionManager,
  type CmsRecord,
} from "@/components/admin/cms-collection-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = { title: "Services Management" };

async function AdminServicesContent() {
  await requireAdmin("/admin/services");
  const supabase = await createClient();
  const { data } = await supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <CmsCollectionManager
      table="services"
      pageTitle="Services"
      pageSubtitle="Kelola katalog layanan digital, kreatif, dan kolaborasi yang ditawarkan GLINESHA."
      addButtonLabel="Tambah Layanan"
      titleKey="title"
      subtitleKey="short_description"
      badgeKey="category"
      metaKey="price_label"
      items={(data ?? []) as CmsRecord[]}
      fields={[
        { name: "title", label: "Nama Layanan", type: "text", required: true, placeholder: "Pengembangan Website & Aplikasi" },
        { name: "category", label: "Kategori", type: "text", placeholder: "Web Development / UI-UX / Branding" },
        { name: "price_label", label: "Estimasi / Label Harga", type: "text", placeholder: "Custom / Mulai Rp 2.000.000" },
        { name: "short_description", label: "Ringkasan Singkat", type: "textarea", placeholder: "Ringkasan untuk kartu layanan..." },
        { name: "description", label: "Deskripsi Lengkap", type: "textarea", placeholder: "Rincian ruang lingkup dan deliverable..." },
        { name: "sort_order", label: "Urutan Tampil", type: "number", defaultValue: 0 },
        { name: "is_featured", label: "Tampilkan sebagai Layanan Unggulan", type: "checkbox", defaultValue: false },
        { name: "is_published", label: "Terbitkan ke website publik", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

export default function AdminServicesPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminServicesContent />
    </Suspense>
  );
}