-- ============================================================================
-- GLINESHA — 004: Initial Configuration & Master Categories Seed
-- ============================================================================

INSERT INTO public.community_settings (
  id,
  brand_name,
  tagline,
  short_description,
  vision,
  mission,
  core_values,
  contact_email,
  location,
  timezone,
  logo_url
)
VALUES (
  1,
  'GLINESHA',
  'Komunitas Jasa & Pembelajaran',
  'Wadah kolaborasi 9 anggota aktif yang menghadirkan layanan profesional, ruang belajar bersama, serta tata kelola komunitas yang transparan dan modern.',
  'Menjadi komunitas jasa dan pembelajaran yang berdampak, terstruktur, dan berkelanjutan melalui kolaborasi lintas keahlian.',
  ARRAY[
    'Menyediakan layanan jasa berkualitas dengan standar komunikasi yang transparan.',
    'Menyelenggarakan program pembelajaran dan dokumentasi pengetahuan bagi anggota maupun publik.',
    'Menjaga tata kelola internal yang adil melalui sistem rotasi rapat otomatis dan dokumentasi terpusat.'
  ],
  '[
    {"title": "Kolaboratif", "description": "Setiap anggota berkontribusi sesuai keahlian dengan tanggung jawab setara."},
    {"title": "Terstruktur", "description": "Seluruh rapat, rotasi, dan notulensi terdokumentasi rapi dan akuntabel."},
    {"title": "Bertumbuh", "description": "Belajar berkelanjutan dari setiap proyek nyata dan sesi berbagi ilmu."}
  ]'::jsonb,
  'halo@glinesha.org',
  'Indonesia (WIB / Asia/Jakarta)',
  'Asia/Jakarta',
  '/images/logo-glinesha.jpg'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.service_categories (name, slug, description, sort_order)
VALUES
  ('Pengembangan Web & Digital', 'pengembangan-web-digital', 'Pembuatan website, landing page, dan sistem informasi.', 1),
  ('Desain & Identitas Visual', 'desain-identitas-visual', 'Branding, desain grafis, materi publikasi, dan UI/UX.', 2),
  ('Konsultasi & Pendampingan', 'konsultasi-pendampingan', 'Pendampingan teknis, riset, serta pelatihan terapan.', 3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.organization_periods (name, start_date, description, is_current)
VALUES (
  'Periode 2026/2027',
  '2026-01-01',
  'Kepengurusan aktif komunitas GLINESHA.',
  TRUE
)
ON CONFLICT (name) DO NOTHING;