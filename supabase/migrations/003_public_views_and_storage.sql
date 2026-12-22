-- ============================================================================
-- GLINESHA — 003: Safe Public Views & 5 Supabase Storage Buckets
-- ============================================================================

-- 1. View Publik Anggota (Hanya ekspos informasi non-sensitif; tanpa email/telepon)
CREATE OR REPLACE VIEW public.v_public_members AS
SELECT
  id,
  full_name,
  nickname,
  avatar_url,
  bio,
  expertise,
  instagram_url,
  linkedin_url,
  portfolio_url,
  member_number,
  joined_at
FROM public.profiles
WHERE is_active = TRUE
  AND is_public = TRUE
ORDER BY COALESCE(member_number, 999), full_name;

-- 2. View Publik Ringkasan Rapat (Tanpa isi notulensi internal)
CREATE OR REPLACE VIEW public.v_public_meetings AS
SELECT
  m.id,
  m.meeting_code,
  m.title,
  m.description,
  m.meeting_date,
  m.start_time,
  m.end_time,
  m.location_type,
  m.status,
  mm.public_summary,
  mm.is_finalized
FROM public.meetings m
LEFT JOIN public.meeting_minutes mm ON mm.meeting_id = m.id
WHERE m.is_public_summary = TRUE
ORDER BY m.meeting_date DESC, m.start_time DESC;

-- 3. View Publik Struktur Organisasi Aktif
CREATE OR REPLACE VIEW public.v_public_structure AS
SELECT
  op.id,
  per.name AS period_name,
  per.is_current,
  op.division_name,
  op.role_title,
  op.responsibilities,
  op.hierarchy_level,
  op.sort_order,
  p.full_name AS member_name,
  p.avatar_url AS member_avatar_url
FROM public.organization_positions op
JOIN public.organization_periods per ON per.id = op.period_id
LEFT JOIN public.profiles p ON p.id = op.member_id AND p.is_active = TRUE
WHERE op.is_published = TRUE
ORDER BY per.is_current DESC, op.hierarchy_level ASC, op.sort_order ASC;

-- 4. View Statistik Ringkas Beranda
CREATE OR REPLACE VIEW public.v_public_stats AS
SELECT
  (SELECT COUNT(*) FROM public.profiles WHERE is_active = TRUE)::INT AS active_members_count,
  (SELECT COUNT(*) FROM public.services WHERE is_published = TRUE)::INT AS published_services_count,
  (SELECT COUNT(*) FROM public.learning_programs WHERE is_published = TRUE)::INT AS learning_programs_count,
  (SELECT COUNT(*) FROM public.achievements WHERE is_published = TRUE)::INT AS achievements_count,
  (SELECT COUNT(*) FROM public.meetings WHERE status = 'completed')::INT AS completed_meetings_count;

GRANT SELECT ON public.v_public_members TO anon, authenticated;
GRANT SELECT ON public.v_public_meetings TO anon, authenticated;
GRANT SELECT ON public.v_public_structure TO anon, authenticated;
GRANT SELECT ON public.v_public_stats TO anon, authenticated;

-- ============================================================================
-- 5 SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('gallery', 'gallery', TRUE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('services-media', 'services-media', TRUE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('learning-assets', 'learning-assets', FALSE, 26214400, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('documents', 'documents', FALSE, 26214400, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
ON CONFLICT (id) DO NOTHING;

-- Policies untuk Bucket Publik (avatars, gallery, services-media)
CREATE POLICY "storage_public_buckets_read"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('avatars', 'gallery', 'services-media'));

CREATE POLICY "storage_avatars_self_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin())
  );

CREATE POLICY "storage_avatars_self_update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin())
  );

CREATE POLICY "storage_gallery_services_admin_write"
  ON storage.objects FOR ALL
  USING (bucket_id IN ('gallery', 'services-media') AND public.is_admin())
  WITH CHECK (bucket_id IN ('gallery', 'services-media') AND public.is_admin());

-- Policies untuk Bucket Privat (learning-assets, documents)
CREATE POLICY "storage_private_buckets_member_read"
  ON storage.objects FOR SELECT
  USING (
    bucket_id IN ('learning-assets', 'documents')
    AND public.is_active_member()
  );

CREATE POLICY "storage_private_buckets_admin_write"
  ON storage.objects FOR ALL
  USING (
    bucket_id IN ('learning-assets', 'documents')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('learning-assets', 'documents')
    AND public.is_admin()
  );