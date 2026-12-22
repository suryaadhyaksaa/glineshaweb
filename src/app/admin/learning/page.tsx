import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  CmsCollectionManager,
  type CmsRecord,
} from "@/components/admin/cms-collection-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = { title: "Learning Programs" };

async function AdminLearningContent() {
  await requireAdmin("/admin/learning");
  const supabase = await createClient();
  const { data } = await supabase
    .from("learning_programs")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <CmsCollectionManager
      table="learning_programs"
      pageTitle="Learning Programs"
      pageSubtitle="Kelola kurikulum belajar bersama, study group, dan kelas mentoring GLINESHA."
      addButtonLabel="Tambah Program Belajar"
      titleKey="title"
      subtitleKey="description"
      badgeKey="level"
      metaKey="schedule_info"
      items={(data ?? []) as CmsRecord[]}
      fields={[
        { name: "title", label: "Judul Program", type: "text", required: true, placeholder: "Full-Stack Web with Next.js" },
        { name: "category", label: "Bidang / Topik", type: "text", placeholder: "Software Engineering / Design" },
        {
          name: "level",
          label: "Tingkat",
          type: "select",
          options: [
            { value: "Pemula", label: "Pemula" },
            { value: "Menengah", label: "Menengah" },
            { value: "Lanjutan", label: "Lanjutan" },
          ],
          defaultValue: "Pemula",
        },
        { name: "mentor_name", label: "Mentor / Pengampu", type: "text", placeholder: "Nama mentor internal" },
        { name: "schedule_info", label: "Jadwal Pelaksanaan", type: "text", placeholder: "Setiap Sabtu, 19.30 WIB" },
        {
          name: "status",
          label: "Status Program",
          type: "select",
          options: [
            { value: "upcoming", label: "Akan Datang" },
            { value: "ongoing", label: "Sedang Berjalan" },
            { value: "completed", label: "Selesai" },
          ],
          defaultValue: "upcoming",
        },
        { name: "description", label: "Deskripsi & Silabus", type: "textarea", placeholder: "Materi pokok yang dipelajari..." },
        { name: "sort_order", label: "Urutan Tampil", type: "number", defaultValue: 0 },
        { name: "is_published", label: "Terbitkan ke website publik", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

export default function AdminLearningPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminLearningContent />
    </Suspense>
  );
}