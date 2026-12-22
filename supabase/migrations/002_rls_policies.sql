-- ============================================================================
-- GLINESHA — 002: Row Level Security (RLS) Policies untuk 27 Tabel
-- ============================================================================

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles', 'community_settings', 'notifications', 'audit_logs',
    'community_history', 'organization_periods', 'organization_positions',
    'meetings', 'rotation_cycles', 'rotation_queue', 'meeting_assignments',
    'meeting_minutes', 'meeting_attachments', 'meeting_attendance', 'meeting_tasks',
    'service_categories', 'services', 'service_inquiries',
    'learning_programs', 'learning_materials', 'learning_registrations',
    'achievements', 'activities', 'gallery_albums', 'gallery_items',
    'announcements', 'contact_messages'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 1. profiles (Publik hanya lewat v_public_members; Member aktif bisa lihat sesama)
-- ----------------------------------------------------------------------------
CREATE POLICY "profiles_select_active_members"
  ON public.profiles FOR SELECT
  USING (public.is_active_member() OR id = auth.uid());

CREATE POLICY "profiles_update_self"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() AND is_active = TRUE)
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND is_active = (SELECT p.is_active FROM public.profiles p WHERE p.id = auth.uid())
  );

CREATE POLICY "profiles_manage_super_admin"
  ON public.profiles FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 2. community_settings
-- ----------------------------------------------------------------------------
CREATE POLICY "settings_public_read"
  ON public.community_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "settings_admin_update"
  ON public.community_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. notifications
-- ----------------------------------------------------------------------------
CREATE POLICY "notifications_own_read"
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "notifications_own_update"
  ON public.notifications FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "notifications_admin_insert"
  ON public.notifications FOR INSERT
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. audit_logs (Super Admin & Admin read, insert oleh sistem/admin)
-- ----------------------------------------------------------------------------
CREATE POLICY "audit_logs_admin_read"
  ON public.audit_logs FOR SELECT
  USING (public.is_admin());

CREATE POLICY "audit_logs_authenticated_insert"
  ON public.audit_logs FOR INSERT
  WITH CHECK (public.is_active_member());

-- ----------------------------------------------------------------------------
-- 5-7. Sejarah & Struktur Organisasi
-- ----------------------------------------------------------------------------
CREATE POLICY "history_public_read"
  ON public.community_history FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "history_admin_manage"
  ON public.community_history FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "periods_public_read"
  ON public.organization_periods FOR SELECT
  USING (TRUE);

CREATE POLICY "periods_admin_manage"
  ON public.organization_periods FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "positions_public_read"
  ON public.organization_positions FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "positions_admin_manage"
  ON public.organization_positions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8-15. Rapat, Rotasi Otomatis, Notulensi, Lampiran, Absensi & Tugas
-- ----------------------------------------------------------------------------
CREATE POLICY "meetings_read"
  ON public.meetings FOR SELECT
  USING (public.is_active_member() OR is_public_summary = TRUE);

CREATE POLICY "meetings_admin_manage"
  ON public.meetings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "rotation_cycles_member_read"
  ON public.rotation_cycles FOR SELECT
  USING (public.is_active_member());

CREATE POLICY "rotation_cycles_admin_manage"
  ON public.rotation_cycles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "rotation_queue_member_read"
  ON public.rotation_queue FOR SELECT
  USING (public.is_active_member());

CREATE POLICY "rotation_queue_admin_manage"
  ON public.rotation_queue FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "assignments_member_read"
  ON public.meeting_assignments FOR SELECT
  USING (public.is_active_member());

CREATE POLICY "assignments_admin_manage"
  ON public.meeting_assignments FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "minutes_member_read"
  ON public.meeting_minutes FOR SELECT
  USING (public.is_active_member());

CREATE POLICY "minutes_notulen_or_admin_write"
  ON public.meeting_minutes FOR ALL
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.meeting_assignments ma
      WHERE ma.meeting_id = meeting_minutes.meeting_id
        AND ma.role_type = 'notulen'
        AND ma.member_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.meeting_assignments ma
      WHERE ma.meeting_id = meeting_minutes.meeting_id
        AND ma.role_type = 'notulen'
        AND ma.member_id = auth.uid()
    )
  );

CREATE POLICY "attachments_member_read"
  ON public.meeting_attachments FOR SELECT
  USING (public.is_active_member());

CREATE POLICY "attachments_member_or_admin_insert"
  ON public.meeting_attachments FOR INSERT
  WITH CHECK (public.is_active_member());

CREATE POLICY "attachments_admin_delete"
  ON public.meeting_attachments FOR DELETE
  USING (public.is_admin() OR uploaded_by = auth.uid());

CREATE POLICY "attendance_member_read"
  ON public.meeting_attendance FOR SELECT
  USING (public.is_active_member());

CREATE POLICY "attendance_self_or_admin_write"
  ON public.meeting_attendance FOR ALL
  USING (public.is_admin() OR member_id = auth.uid())
  WITH CHECK (public.is_admin() OR member_id = auth.uid());

CREATE POLICY "tasks_member_read"
  ON public.meeting_tasks FOR SELECT
  USING (public.is_active_member());

CREATE POLICY "tasks_assignee_update"
  ON public.meeting_tasks FOR UPDATE
  USING (assignee_id = auth.uid() OR public.is_admin())
  WITH CHECK (assignee_id = auth.uid() OR public.is_admin());

CREATE POLICY "tasks_admin_manage"
  ON public.meeting_tasks FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 16-18. Jasa & Permintaan Layanan
-- ----------------------------------------------------------------------------
CREATE POLICY "service_categories_public_read"
  ON public.service_categories FOR SELECT
  USING (TRUE);

CREATE POLICY "service_categories_admin_manage"
  ON public.service_categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "services_public_read"
  ON public.services FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "services_admin_manage"
  ON public.services FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "inquiries_public_insert"
  ON public.service_inquiries FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "inquiries_admin_manage"
  ON public.service_inquiries FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 19-21. Program Pembelajaran
-- ----------------------------------------------------------------------------
CREATE POLICY "learning_programs_read"
  ON public.learning_programs FOR SELECT
  USING (
    (is_published = TRUE AND audience IN ('public', 'hybrid'))
    OR public.is_active_member()
  );

CREATE POLICY "learning_programs_admin_manage"
  ON public.learning_programs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "learning_materials_read"
  ON public.learning_materials FOR SELECT
  USING (is_public = TRUE OR public.is_active_member());

CREATE POLICY "learning_materials_admin_manage"
  ON public.learning_materials FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "learning_registrations_public_insert"
  ON public.learning_registrations FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "learning_registrations_own_or_admin_read"
  ON public.learning_registrations FOR SELECT
  USING (member_id = auth.uid() OR public.is_admin());

CREATE POLICY "learning_registrations_admin_manage"
  ON public.learning_registrations FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 22-27. Pencapaian, Aktivitas, Galeri, Pengumuman & Kontak
-- ----------------------------------------------------------------------------
CREATE POLICY "achievements_public_read"
  ON public.achievements FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "achievements_admin_manage"
  ON public.achievements FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "activities_public_read"
  ON public.activities FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "activities_admin_manage"
  ON public.activities FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "gallery_albums_public_read"
  ON public.gallery_albums FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "gallery_albums_admin_manage"
  ON public.gallery_albums FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "gallery_items_public_read"
  ON public.gallery_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.gallery_albums ga
      WHERE ga.id = gallery_items.album_id
        AND (ga.is_published = TRUE OR public.is_admin())
    )
  );

CREATE POLICY "gallery_items_admin_manage"
  ON public.gallery_items FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "announcements_read"
  ON public.announcements FOR SELECT
  USING (
    (is_published = TRUE AND audience = 'public')
    OR (is_published = TRUE AND public.is_active_member())
    OR public.is_admin()
  );

CREATE POLICY "announcements_admin_manage"
  ON public.announcements FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "contact_messages_public_insert"
  ON public.contact_messages FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "contact_messages_admin_manage"
  ON public.contact_messages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());