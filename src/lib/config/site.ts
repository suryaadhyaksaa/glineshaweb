import type {
  CommunityStatItem,
  NavItem,
  PreviewCardPlaceholder,
  SiteDesignConfig,
} from "@/types/site";

/**
 * Konfigurasi awal konten publik Glinesha.
 * Nilai di bawah adalah placeholder terstruktur dan BUKAN data final resmi.
 * Pada Tahap 3 & 6, nilai ini akan disinkronkan secara dinamis dari tabel `community_settings`.
 */
export const SITE_CONFIG: SiteDesignConfig = {
  brandName: "GLINESHA",
  tagline: "Kolaborasi Jasa & Pembelajaran Komunitas",
  shortDescription:
    "Platform digital komunitas yang menghimpun layanan kolaboratif, ruang pembelajaran terstruktur, dokumentasi perjalanan, serta tata kelola internal anggota secara transparan.",
  aboutHeadline:
    "Ruang Bertumbuh untuk Karya Jasa dan Pembelajaran Berkelanjutan.",
  aboutSummary:
    "Deskripsi lengkap profil, latar belakang, visi, dan misi Glinesha dapat diatur dan diperbarui secara langsung oleh Admin melalui modul Community Settings.",
  aboutMissionNote:
    "Setiap informasi resmi komunitas—mulai dari sejarah, daftar layanan, program kelas, hingga pencapaian—dikelola terpusat melalui CMS internal.",
  contactEmailPlaceholder: "kontak@glinesha.org (Dikelola via Admin)",
  locationPlaceholder: "Lokasi Komunitas (Dikelola via Admin)",
};

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/about" },
  { label: "Layanan", href: "/services" },
  { label: "Pembelajaran", href: "/learning" },
  { label: "Sejarah", href: "/history" },
  { label: "Anggota", href: "/members" },
  { label: "Jadwal Rapat", href: "/meetings" },
  { label: "Kontak", href: "/contact" },
];

/**
 * Placeholder terstruktur untuk preview layanan sebelum integrasi database (Tahap 3).
 * Tidak mencantumkan jenis layanan fiktif sebagai fakta resmi.
 */
export const SERVICE_PREVIEW_PLACEHOLDERS: PreviewCardPlaceholder[] = [
  {
    id: "service-slot-1",
    category: "Kategori Layanan • CMS",
    title: "Slot Katalog Layanan #1",
    description:
      "Ringkasan layanan, manfaat, portofolio, serta tombol permintaan layanan akan tampil otomatis setelah Admin memublikasikan katalog di Dashboard.",
    statusLabel: "Menunggu Konten Admin",
    href: "/services",
  },
  {
    id: "service-slot-2",
    category: "Kategori Layanan • CMS",
    title: "Slot Katalog Layanan #2",
    description:
      "Admin dapat menambahkan nama layanan, gambar, status ketersediaan, serta menerima permintaan layanan langsung melalui formulir terintegrasi.",
    statusLabel: "Menunggu Konten Admin",
    href: "/services",
  },
  {
    id: "service-slot-3",
    category: "Kategori Layanan • CMS",
    title: "Slot Katalog Layanan #3",
    description:
      "Seluruh entri layanan dikelola secara dinamis tanpa perlu mengubah source code dan terhubung dengan manajemen permintaan internal.",
    statusLabel: "Menunggu Konten Admin",
    href: "/services",
  },
];

/**
 * Placeholder terstruktur untuk preview pembelajaran sebelum integrasi database (Tahap 3).
 */
export const LEARNING_PREVIEW_PLACEHOLDERS: PreviewCardPlaceholder[] = [
  {
    id: "learning-slot-1",
    category: "Program Pembelajaran • CMS",
    title: "Slot Program / Workshop #1",
    description:
      "Informasi materi pembelajaran, jadwal sesi, pengajar, serta status pendaftaran peserta akan ditampilkan dari modul Learning Programs.",
    statusLabel: "Dikelola via Admin",
    href: "/learning",
  },
  {
    id: "learning-slot-2",
    category: "Program Pembelajaran • CMS",
    title: "Slot Kelas / Diskusi #2",
    description:
      "Dokumentasi kelas dan ringkasan kurikulum komunitas dapat dipublikasikan secara berkala melalui Admin Dashboard.",
    statusLabel: "Dikelola via Admin",
    href: "/learning",
  },
];

/**
 * Statistik komunitas tahap awal.
 * Nilai 9 anggota mencerminkan kuota tetap sistem rotasi rapat Glinesha;
 * statistik operasional lain dimulai dari 0 sampai data produksi masuk di Tahap 3.
 */
export const COMMUNITY_STATS_PLACEHOLDERS: CommunityStatItem[] = [
  {
    id: "members-quota",
    label: "Anggota Aktif Rotasi",
    value: 9,
    description: "Kuota anggota dalam siklus rotasi PJR & Notulensi.",
  },
  {
    id: "services-count",
    label: "Layanan Terpublikasi",
    value: 0,
    suffix: "+",
    description: "Tersinkronisasi otomatis dari katalog layanan Admin.",
  },
  {
    id: "learning-count",
    label: "Program Pembelajaran",
    value: 0,
    suffix: "+",
    description: "Kelas, workshop, dan sesi belajar terjadwal.",
  },
  {
    id: "activities-count",
    label: "Dokumentasi Kegiatan",
    value: 0,
    suffix: "+",
    description: "Arsip aktivitas, pencapaian, dan galeri komunitas.",
  },
];
