-- ============================================================================
-- GLINESHA — 001: Core Schema, ENUMs, 27 Tables, Indexes & Triggers
-- Target: Supabase PostgreSQL 15+ | Timezone Default: Asia/Jakarta (WIB)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. ENUM Types
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('super_admin', 'admin', 'member');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.meeting_status AS ENUM ('scheduled', 'ongoing', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.rotation_role_type AS ENUM ('pjr', 'notulen');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.rotation_queue_status AS ENUM ('pending', 'assigned', 'completed', 'skipped');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.attendance_status AS ENUM ('hadir', 'izin', 'sakit', 'alfa');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.task_status AS ENUM ('todo', 'in_progress', 'done', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.task_priority AS ENUM ('low', 'medium', 'high');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.inquiry_status AS ENUM ('new', 'reviewing', 'contacted', 'accepted', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.learning_audience AS ENUM ('public', 'internal', 'hybrid');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.learning_status AS ENUM ('draft', 'open', 'ongoing', 'completed', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Trigger Function: Auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- DOMAIN A: IDENTITAS, PENGATURAN & AUDIT (4 Tabel)
-- ============================================================================

-- Tabel 1: profiles (terhubung 1:1 dengan auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  nickname TEXT,
  role public.app_role NOT NULL DEFAULT 'member',
  avatar_url TEXT,
  bio TEXT,
  expertise TEXT[] NOT NULL DEFAULT '{}',
  phone TEXT,
  instagram_url TEXT,
  linkedin_url TEXT,
  portfolio_url TEXT,
  member_number SMALLINT UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  include_in_rotation BOOLEAN NOT NULL DEFAULT TRUE,
  joined_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 2: community_settings (singleton konfigurasi situs)
CREATE TABLE IF NOT EXISTS public.community_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'GLINESHA',
  tagline TEXT NOT NULL DEFAULT 'Komunitas Jasa & Pembelajaran',
  short_description TEXT NOT NULL,
  vision TEXT,
  mission TEXT[] NOT NULL DEFAULT '{}',
  core_values JSONB NOT NULL DEFAULT '[]'::jsonb,
  contact_email TEXT,
  contact_phone TEXT,
  whatsapp_url TEXT,
  instagram_url TEXT,
  linkedin_url TEXT,
  location TEXT,
  timezone TEXT NOT NULL DEFAULT 'Asia/Jakarta',
  logo_url TEXT NOT NULL DEFAULT '/images/logo-glinesha.jpg',
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 3: notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  action_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 4: audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- DOMAIN B: SEJARAH & STRUKTUR ORGANISASI (3 Tabel)
-- ============================================================================

-- Tabel 5: community_history
CREATE TABLE IF NOT EXISTS public.community_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year_label TEXT NOT NULL,
  event_date DATE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  details TEXT,
  image_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 6: organization_periods
CREATE TABLE IF NOT EXISTS public.organization_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE,
  description TEXT,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 7: organization_positions
CREATE TABLE IF NOT EXISTS public.organization_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID NOT NULL REFERENCES public.organization_periods(id) ON DELETE CASCADE,
  member_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  division_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  responsibilities TEXT,
  hierarchy_level SMALLINT NOT NULL DEFAULT 2,
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- DOMAIN C: RAPAT, ROTASI OTOMATIS, NOTULENSI & TUGAS (8 Tabel)
-- ============================================================================

-- Tabel 8: meetings
CREATE TABLE IF NOT EXISTS public.meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_code TEXT UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  agenda TEXT,
  meeting_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  location_type TEXT NOT NULL DEFAULT 'online' CHECK (location_type IN ('online', 'offline', 'hybrid')),
  location_detail TEXT,
  meeting_link TEXT,
  status public.meeting_status NOT NULL DEFAULT 'scheduled',
  is_public_summary BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 9: rotation_cycles (siklus acak independen untuk PJR dan Notulensi)
CREATE TABLE IF NOT EXISTS public.rotation_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_type public.rotation_role_type NOT NULL,
  cycle_number INT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (role_type, cycle_number)
);

-- Tabel 10: rotation_queue (urutan giliran anggota per siklus)
CREATE TABLE IF NOT EXISTS public.rotation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES public.rotation_cycles(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  queue_order SMALLINT NOT NULL,
  status public.rotation_queue_status NOT NULL DEFAULT 'pending',
  assigned_meeting_id UUID REFERENCES public.meetings(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (cycle_id, member_id),
  UNIQUE (cycle_id, queue_order)
);

-- Tabel 11: meeting_assignments (penugasan final PJR & Notulensi per rapat)
CREATE TABLE IF NOT EXISTS public.meeting_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
  role_type public.rotation_role_type NOT NULL,
  member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  rotation_queue_id UUID REFERENCES public.rotation_queue(id) ON DELETE SET NULL,
  is_manual_override BOOLEAN NOT NULL DEFAULT FALSE,
  override_reason TEXT,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (meeting_id, role_type)
);

-- Tabel 12: meeting_minutes (notulensi internal & ringkasan publik)
CREATE TABLE IF NOT EXISTS public.meeting_minutes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL UNIQUE REFERENCES public.meetings(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  public_summary TEXT,
  internal_content TEXT NOT NULL DEFAULT '',
  key_decisions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_finalized BOOLEAN NOT NULL DEFAULT FALSE,
  finalized_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 13: meeting_attachments
CREATE TABLE IF NOT EXISTS public.meeting_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size_bytes BIGINT,
  mime_type TEXT,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 14: meeting_attendance
CREATE TABLE IF NOT EXISTS public.meeting_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status public.attendance_status NOT NULL DEFAULT 'hadir',
  notes TEXT,
  checked_in_at TIMESTAMPTZ,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (meeting_id, member_id)
);

-- Tabel 15: meeting_tasks
CREATE TABLE IF NOT EXISTS public.meeting_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID REFERENCES public.meetings(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  assignee_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  due_date DATE,
  priority public.task_priority NOT NULL DEFAULT 'medium',
  status public.task_status NOT NULL DEFAULT 'todo',
  completed_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- DOMAIN D: JASA & PERMINTAAN LAYANAN (3 Tabel)
-- ============================================================================

-- Tabel 16: service_categories
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 17: services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT NOT NULL,
  full_description TEXT,
  deliverables TEXT[] NOT NULL DEFAULT '{}',
  price_label TEXT,
  estimated_duration TEXT,
  cover_image_url TEXT,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 18: service_inquiries
CREATE TABLE IF NOT EXISTS public.service_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  requester_name TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  requester_phone TEXT,
  organization TEXT,
  project_brief TEXT NOT NULL,
  budget_range TEXT,
  target_deadline DATE,
  status public.inquiry_status NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  handled_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- DOMAIN E: PROGRAM PEMBELAJARAN (3 Tabel)
-- ============================================================================

-- Tabel 19: learning_programs
CREATE TABLE IF NOT EXISTS public.learning_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  description TEXT,
  audience public.learning_audience NOT NULL DEFAULT 'public',
  level TEXT NOT NULL DEFAULT 'Semua Level',
  instructor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  instructor_name TEXT,
  schedule_text TEXT,
  start_date DATE,
  end_date DATE,
  quota INT,
  cover_image_url TEXT,
  status public.learning_status NOT NULL DEFAULT 'open',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 20: learning_materials
CREATE TABLE IF NOT EXISTS public.learning_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.learning_programs(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  material_type TEXT NOT NULL DEFAULT 'document' CHECK (material_type IN ('document', 'slide', 'video', 'link')),
  file_path TEXT,
  external_url TEXT,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 21: learning_registrations
CREATE TABLE IF NOT EXISTS public.learning_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.learning_programs(id) ON DELETE CASCADE,
  member_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  participant_name TEXT NOT NULL,
  participant_email TEXT NOT NULL,
  participant_phone TEXT,
  motivation TEXT,
  status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'confirmed', 'attended', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- DOMAIN F: PUBLIKASI, GALERI & KONTAK (6 Tabel)
-- ============================================================================

-- Tabel 22: achievements
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Komunitas',
  achieved_date DATE,
  year_label TEXT NOT NULL,
  issuer TEXT,
  description TEXT NOT NULL,
  image_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 23: activities
CREATE TABLE IF NOT EXISTS public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'Kegiatan',
  event_date DATE NOT NULL,
  location TEXT,
  summary TEXT NOT NULL,
  content TEXT,
  cover_image_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 24: gallery_albums
CREATE TABLE IF NOT EXISTS public.gallery_albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  event_date DATE,
  cover_image_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 25: gallery_items
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID NOT NULL REFERENCES public.gallery_albums(id) ON DELETE CASCADE,
  title TEXT,
  caption TEXT,
  image_url TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 26: announcements
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  audience TEXT NOT NULL DEFAULT 'internal' CHECK (audience IN ('internal', 'public')),
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 27: contact_messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status public.inquiry_status NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  replied_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES & UPDATED_AT TRIGGERS
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_role_active ON public.profiles(role, is_active);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_meetings_date_status ON public.meetings(meeting_date DESC, status);
CREATE INDEX IF NOT EXISTS idx_rotation_queue_cycle_order ON public.rotation_queue(cycle_id, queue_order);
CREATE INDEX IF NOT EXISTS idx_meeting_tasks_assignee_status ON public.meeting_tasks(assignee_id, status);
CREATE INDEX IF NOT EXISTS idx_services_published ON public.services(is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_learning_published ON public.learning_programs(is_published, status);
CREATE INDEX IF NOT EXISTS idx_announcements_audience ON public.announcements(audience, is_published, published_at DESC);

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles', 'community_settings', 'community_history', 'organization_periods',
    'organization_positions', 'meetings', 'rotation_queue', 'meeting_minutes',
    'meeting_attendance', 'meeting_tasks', 'services', 'service_inquiries',
    'learning_programs', 'learning_materials', 'achievements', 'activities',
    'gallery_albums', 'announcements', 'contact_messages'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END $$;

-- ============================================================================
-- SECURITY DEFINER HELPERS (Mencegah Rekursi RLS pada tabel profiles)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE;
$$;

CREATE OR REPLACE FUNCTION public.is_active_member()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
      AND role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
      AND role = 'super_admin'
  );
$$;

-- Trigger otomatis membuat baris di public.profiles saat akun dibuat di Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
  v_role public.app_role;
BEGIN
  v_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    SPLIT_PART(NEW.email, '@', 1)
  );

  v_role := CASE
    WHEN NEW.raw_user_meta_data->>'role' IN ('super_admin', 'admin', 'member')
      THEN (NEW.raw_user_meta_data->>'role')::public.app_role
    ELSE 'member'::public.app_role
  END;

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (NEW.id, NEW.email, v_name, v_role)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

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