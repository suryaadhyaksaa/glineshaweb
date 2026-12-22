import type {
  AboutContent,
  AchievementItem,
  ActivityItem,
  GalleryMediaItem,
  HistoryMilestone,
  LearningProgramItem,
  OrgPositionNode,
  PublicMeetingItem,
  PublicMemberProfile,
  ServiceItem,
} from "@/types/public";

/**
 * Seluruh data di file ini adalah BLUEPRINT PLACEHOLDER CMS untuk Tahap 2.
 * TIDAK ADA nama anggota, sejarah, layanan resmi, atau prestasi fiktif.
 * Pada Tahap 3 & 6, seluruh data otomatis diambil dari tabel Supabase.
 */

export const ABOUT_CMS_PLACEHOLDER: AboutContent = {
  profile:
    "Glinesha adalah platform komunitas digital yang berfokus pada kolaborasi di bidang jasa dan pembelajaran. Konten profil resmi lengkap dapat disunting langsung melalui Admin Dashboard → Settings.",
  background:
    "Latar belakang berdirinya Glinesha akan ditampilkan di sini setelah pengurus mengisinya melalui modul manajemen konten komunitas.",
  purpose:
    "Menjadi wadah bertumbuh bagi anggota dalam menyelenggarakan karya jasa yang terstruktur, sesi pembelajaran berkelanjutan, serta tata kelola internal yang adil dan terdokumentasi.",
  vision:
    "[Placeholder Visi Resmi Glinesha — dapat diperbarui melalui Admin Dashboard tanpa mengubah kode sumber.]",
  missions: [
    "Menyediakan ruang publikasi layanan komunitas yang dikelola transparan oleh pengurus.",
    "Menyelenggarakan kegiatan pembelajaran, diskusi, dan dokumentasi materi secara berkala.",
    "Menjalankan tata kelola rapat, notulensi, dan rotasi tanggung jawab yang adil untuk seluruh 9 anggota.",
  ],
  values: [
    {
      title: "Kolaboratif",
      description:
        "Setiap layanan dan kegiatan pembelajaran bertumpu pada kerja sama terstruktur antaranggota.",
    },
    {
      title: "Berorientasi Belajar",
      description:
        "Mengutamakan pertumbuhan kapasitas bersama melalui kelas, diskusi, dan refleksi proyek.",
    },
    {
      title: "Akuntabel",
      description:
        "Tanggung jawab rapat, notulensi, dan tindak lanjut dicatat transparan melalui sistem rotasi.",
    },
    {
      title: "Profesional",
      description:
        "Menjaga standar komunikasi publik, dokumentasi, dan privasi data internal komunitas.",
    },
  ],
  serviceFocus:
    "Ruang lingkup resmi bidang jasa Glinesha sepenuhnya fleksibel dan dikelola melalui modul Admin Services agar selalu mencerminkan layanan aktif komunitas.",
  learningFocus:
    "Program pembelajaran mencakup kelas, workshop, diskusi terarah, dan arsip materi yang dikelola melalui modul Admin Learning Programs.",
};

export const SERVICES_CMS_PLACEHOLDERS: ServiceItem[] = [
  {
    id: "cms-service-1",
    slug: "slot-layanan-1",
    name: "Slot Katalog Layanan #1",
    category: "Kategori Layanan (CMS)",
    shortDescription:
      "Placeholder terstruktur untuk layanan komunitas. Admin dapat mengubah nama, kategori, gambar, dan ketersediaan secara langsung.",
    fullDescription:
      "Halaman detail ini menampilkan uraian lengkap layanan, cakupan hasil, portofolio terkait, serta formulir permintaan layanan yang terhubung ke sistem internal Admin Glinesha.",
    benefits: [
      "Poin manfaat atau hasil layanan #1 (diatur oleh Admin)",
      "Poin manfaat atau hasil layanan #2 (diatur oleh Admin)",
      "Poin manfaat atau hasil layanan #3 (diatur oleh Admin)",
    ],
    portfolioSummary:
      "Dokumentasi portofolio terkait layanan ini akan muncul otomatis setelah Admin melampirkan studi kasus atau dokumentasi proyek.",
    availability: "draft_cms",
    availabilityLabel: "Siap Diatur Admin",
    isPlaceholder: true,
  },
  {
    id: "cms-service-2",
    slug: "slot-layanan-2",
    name: "Slot Katalog Layanan #2",
    category: "Kategori Layanan (CMS)",
    shortDescription:
      "Setiap jenis layanan baru yang ditambahkan di Admin Dashboard otomatis membentuk halaman detail /services/[slug].",
    fullDescription:
      "Deskripsi komprehensif mengenai alur pengerjaan, estimasi, dan luaran layanan akan ditarik dari tabel `services` pada Tahap 3.",
    benefits: [
      "Ringkasan manfaat utama #1 (dikelola via Admin CMS)",
      "Ringkasan manfaat utama #2 (dikelola via Admin CMS)",
    ],
    portfolioSummary:
      "Belum ada portofolio terpublikasi pada slot layanan ini.",
    availability: "draft_cms",
    availabilityLabel: "Siap Diatur Admin",
    isPlaceholder: true,
  },
  {
    id: "cms-service-3",
    slug: "slot-layanan-3",
    name: "Slot Katalog Layanan #3",
    category: "Kategori Layanan (CMS)",
    shortDescription:
      "Tidak ada jenis layanan fiktif yang ditetapkan di kode. Gunakan tombol permintaan layanan untuk menguji alur formulir.",
    fullDescription:
      "Slot ini mendemonstrasikan struktur presentasi layanan, badge status ketersediaan, serta integrasi formulir permintaan layanan.",
    benefits: [
      "Penjabaran hasil layanan sesuai konfigurasi pengurus",
      "Komunikasi tindak lanjut terpusat di Admin Dashboard",
    ],
    portfolioSummary: "Portofolio akan tampil apabila diaktifkan oleh Admin.",
    availability: "draft_cms",
    availabilityLabel: "Siap Diatur Admin",
    isPlaceholder: true,
  },
];

export const LEARNING_CMS_PLACEHOLDERS: LearningProgramItem[] = [
  {
    id: "cms-learning-1",
    slug: "slot-program-pembelajaran-1",
    title: "Slot Program Pembelajaran #1",
    format: "Kelas / Workshop (CMS)",
    description:
      "Placeholder program pembelajaran Glinesha. Admin dapat mengatur judul, kurikulum materi, jadwal sesi, pengajar, serta membuka atau menutup pendaftaran peserta.",
    materials: [
      "Modul / Materi Pembelajaran #1 (dikelola via Admin)",
      "Modul / Materi Pembelajaran #2 (dikelola via Admin)",
      "Sesi Diskusi & Dokumentasi Evaluasi",
    ],
    scheduleSummary: "Jadwal sesi ditentukan melalui Admin Dashboard (WIB)",
    mentorLabel: "Pengajar / Mentor (Ditampilkan jika tersedia)",
    documentationNote:
      "Dokumentasi kegiatan dan ringkasan materi akan muncul setelah sesi berlangsung.",
    status: "open",
    statusLabel: "Preview Pendaftaran Aktif",
    registrationOpen: true,
    isPlaceholder: true,
  },
  {
    id: "cms-learning-2",
    slug: "slot-program-pembelajaran-2",
    title: "Slot Program Pembelajaran #2",
    format: "Diskusi / Sesi Belajar (CMS)",
    description:
      "Menampilkan contoh program dengan status pendaftaran tertutup atau khusus internal, sehingga pengunjung hanya melihat ringkasan materi dan dokumentasi.",
    materials: [
      "Ringkasan Topik Pembelajaran #1",
      "Ringkasan Topik Pembelajaran #2",
    ],
    scheduleSummary: "Menunggu penjadwalan resmi Admin",
    mentorLabel: "Fasilitator Komunitas (CMS)",
    documentationNote: "Arsip dokumentasi terhubung dengan galeri komunitas.",
    status: "upcoming",
    statusLabel: "Segera Dijadwalkan",
    registrationOpen: false,
    isPlaceholder: true,
  },
];

export const HISTORY_CMS_PLACEHOLDERS: HistoryMilestone[] = [
  {
    id: "history-slot-1",
    yearLabel: "Tahap Awal (CMS)",
    title: "Inisiasi & Latar Belakang Pendirian",
    category: "Pendirian",
    summary:
      "Slot catatan awal terbentuknya komunitas Glinesha—termasuk tahun resmi dan cerita latar belakang yang akan diisi oleh Admin.",
    details:
      "Melalui menu Community History di Admin Dashboard, pengurus dapat menuliskan narasi pendirian, melampirkan foto dokumentasi, dan mengurutkan linimasa secara dinamis.",
    imageCaption: "Slot dokumentasi foto fase awal (upload via Admin)",
    isPlaceholder: true,
  },
  {
    id: "history-slot-2",
    yearLabel: "Fase Pertumbuhan (CMS)",
    title: "Pengembangan Program Jasa & Pembelajaran",
    category: "Perkembangan",
    summary:
      "Slot dokumentasi momen penting saat komunitas mulai memperluas layanan dan kegiatan belajar bersama.",
    details:
      "Setiap entri linimasa mendukung deskripsi terstruktur, kategori peristiwa, dan catatan dokumentasi tanpa perlu mengubah source code.",
    imageCaption: "Slot dokumentasi kegiatan pembelajaran & jasa",
    isPlaceholder: true,
  },
  {
    id: "history-slot-3",
    yearLabel: "Pembaruan Struktur (CMS)",
    title: "Penataan Struktur & Sistem Rotasi Internal",
    category: "Struktur",
    summary:
      "Slot pencatatan perubahan struktur kepengurusan serta penerapan tata kelola rapat digital untuk 9 anggota aktif.",
    details:
      "Perubahan kepengurusan dan tonggak organisasi berikutnya dapat ditambahkan terus-menerus oleh Admin.",
    structureChangeNote:
      "Catatan perubahan struktur organisasi (opsional via Admin CMS).",
    imageCaption: "Slot dokumentasi struktur & pertemuan komunitas",
    isPlaceholder: true,
  },
];

/**
 * 9 slot anggota sesuai kapasitas sistem rotasi Glinesha.
 * Tidak mencantumkan nama fiktif maupun kontak pribadi.
 */
export const MEMBERS_CMS_PLACEHOLDERS: PublicMemberProfile[] = Array.from(
  { length: 9 },
  (_, index) => {
    const num = index + 1;
    return {
      id: `member-slot-${num}`,
      slotNumber: num,
      fullName: `Anggota Glinesha #${num}`,
      positionTitle: "Jabatan / Peran (Diatur via Admin)",
      shortBio:
        "Profil singkat anggota akan ditampilkan di sini setelah Admin melengkapi data anggota. Email pribadi dan nomor telepon tidak pernah diekspos ke halaman publik.",
      expertiseRole: "Bidang Keahlian / Kontribusi (CMS)",
      membershipPeriod: "Periode Keanggotaan Aktif",
      avatarInitials: `A${num}`,
      avatarUrl: null,
      isPlaceholder: true,
    };
  },
);

export const ORG_STRUCTURE_CMS_PLACEHOLDERS: OrgPositionNode[] = [
  {
    id: "org-root",
    title: "Jabatan Pimpinan / Koordinator Utama (CMS)",
    level: 1,
    parentId: null,
    memberName: "Ditugaskan via Admin Dashboard",
    period: "Periode Aktif (CMS)",
    responsibilities:
      "Mengkoordinasikan arah komunitas, pelaksanaan rapat, serta sinergi bidang jasa dan pembelajaran.",
    isPlaceholder: true,
  },
  {
    id: "org-div-1",
    title: "Bidang Layanan & Jasa (CMS)",
    level: 2,
    parentId: "org-root",
    memberName: "Ditugaskan via Admin Dashboard",
    period: "Periode Aktif (CMS)",
    responsibilities:
      "Mengelola katalog layanan, standar mutu hasil jasa, dan tindak lanjut permintaan layanan publik.",
    isPlaceholder: true,
  },
  {
    id: "org-div-2",
    title: "Bidang Pembelajaran & Kurikulum (CMS)",
    level: 2,
    parentId: "org-root",
    memberName: "Ditugaskan via Admin Dashboard",
    period: "Periode Aktif (CMS)",
    responsibilities:
      "Merancang kelas, workshop, jadwal mentoring, serta arsip materi pembelajaran komunitas.",
    isPlaceholder: true,
  },
  {
    id: "org-div-3",
    title: "Administrasi, Dokumentasi & Internal (CMS)",
    level: 2,
    parentId: "org-root",
    memberName: "Ditugaskan via Admin Dashboard",
    period: "Periode Aktif (CMS)",
    responsibilities:
      "Mengelola jadwal rapat, arsip notulensi internal, galeri dokumentasi, dan keteraturan rotasi 9 anggota.",
    isPlaceholder: true,
  },
];

export const ACHIEVEMENTS_CMS_PLACEHOLDERS: AchievementItem[] = [
  {
    id: "ach-slot-1",
    title: "Slot Pencapaian Komunitas #1",
    yearLabel: "Tahun (CMS)",
    category: "Kategori Pencapaian",
    description:
      "Belum ada pencapaian resmi yang dipublikasikan. Admin dapat menambahkan nama pencapaian, tahun, kategori, dan dokumentasi melalui modul Achievements.",
    additionalInfo: "Informasi tambahan & tautan dokumentasi (opsional).",
    documentationLabel: "Slot Dokumentasi Pencapaian",
    isPlaceholder: true,
  },
  {
    id: "ach-slot-2",
    title: "Slot Pencapaian Komunitas #2",
    yearLabel: "Tahun (CMS)",
    category: "Kategori Pencapaian",
    description:
      "Setiap entri pencapaian akan otomatis tampil dalam tampilan kartu maupun linimasa pencapaian publik.",
    additionalInfo: "Dikelola penuh melalui Admin Dashboard.",
    documentationLabel: "Slot Dokumentasi Pencapaian",
    isPlaceholder: true,
  },
];

export const ACTIVITIES_CMS_PLACEHOLDERS: ActivityItem[] = [
  {
    id: "act-slot-1",
    title: "Slot Dokumentasi Workshop",
    category: "Workshop",
    dateLabel: "Tanggal Kegiatan (WIB)",
    summary:
      "Ringkasan kegiatan workshop komunitas akan tampil di sini setelah dipublikasikan melalui Admin Activities.",
    documentationNote: "Terhubung dengan galeri dokumentasi.",
    isPlaceholder: true,
  },
  {
    id: "act-slot-2",
    title: "Slot Kegiatan Diskusi & Pembelajaran",
    category: "Pembelajaran",
    dateLabel: "Tanggal Kegiatan (WIB)",
    summary:
      "Publikasi sesi diskusi, kelas, dan rangkuman kegiatan belajar Glinesha.",
    documentationNote: "Dikelola via Admin CMS.",
    isPlaceholder: true,
  },
  {
    id: "act-slot-3",
    title: "Slot Proyek Jasa & Pertemuan Komunitas",
    category: "Proyek Jasa",
    dateLabel: "Tanggal Kegiatan (WIB)",
    summary:
      "Laporan kegiatan proyek layanan atau pertemuan terbuka yang disetujui untuk publikasi.",
    documentationNote: "Dikelola via Admin CMS.",
    isPlaceholder: true,
  },
];

export const PUBLIC_MEETINGS_CMS_PLACEHOLDERS: PublicMeetingItem[] = [
  {
    id: "meeting-preview-1",
    meetingCode: "MTG-CMS-001",
    title: "Slot Jadwal Rapat Publik (Menunggu Jadwal Admin)",
    meetingDateISO: "2026-12-28",
    timeRangeWIB: "Jadwal fleksibel ditentukan Admin (WIB)",
    publicLocation: "Lokasi / Informasi publik rapat (dikelola Admin)",
    pjrName: "Ditentukan otomatis oleh Sistem Rotasi PJR",
    notulisName: "Ditentukan otomatis oleh Sistem Rotasi Notulensi",
    status: "scheduled",
    statusLabel: "Preview Jadwal",
    isPlaceholder: true,
  },
];

export const GALLERY_CMS_PLACEHOLDERS: GalleryMediaItem[] = [
  {
    id: "gal-1",
    title: "Slot Dokumentasi Foto #1",
    category: "Kegiatan",
    year: "2026",
    mediaType: "photo",
    caption:
      "Foto dokumentasi kegiatan komunitas akan muncul otomatis setelah Admin mengunggah ke bucket Supabase Storage `community-gallery`.",
    mediaUrl: null,
    isPlaceholder: true,
  },
  {
    id: "gal-2",
    title: "Slot Dokumentasi Pembelajaran #2",
    category: "Pembelajaran",
    year: "2026",
    mediaType: "photo",
    caption:
      "Dokumentasi kelas, workshop, dan sesi diskusi komunitas Glinesha.",
    mediaUrl: null,
    isPlaceholder: true,
  },
  {
    id: "gal-3",
    title: "Slot Dokumentasi Video #3",
    category: "Dokumentasi",
    year: "2026",
    mediaType: "video",
    caption:
      "Arsip video kegiatan atau rekap program yang dapat diputar melalui tampilan lightbox.",
    mediaUrl: null,
    isPlaceholder: true,
  },
];

export const CONTACT_CMS_PLACEHOLDER = {
  officialEmail: "kontak@glinesha.org (Dikelola via Admin Settings)",
  locationInfo: "Informasi lokasi komunitas (diatur via Admin Settings)",
  operatingHours: "Senin – Sabtu, zona waktu WIB (Asia/Jakarta)",
  socialLinks: [
    {
      label: "Instagram",
      handle: "@glinesha (Atur via Admin)",
      href: "#contact-form",
    },
    {
      label: "LinkedIn",
      handle: "Glinesha Community (Atur via Admin)",
      href: "#contact-form",
    },
    {
      label: "YouTube",
      handle: "Glinesha Channel (Atur via Admin)",
      href: "#contact-form",
    },
  ],
};
