import { io } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { SiteSettingsValues } from "@/app/admin/cms-actions";

export const DEFAULT_PUBLIC_SETTINGS: SiteSettingsValues = {
  community_name: "GLINESHA",
  tagline: "Kolaborasi, Riset, dan Karya Digital Berdampak",
  about_short:
    "GLINESHA adalah komunitas kolaboratif multidisiplin yang berfokus pada pengembangan talenta, proyek digital, dan pembelajaran berkelanjutan.",
  vision:
    "Menjadi komunitas digital yang produktif, solid, dan menghasilkan karya teknologi serta kreatif bernilai tinggi.",
  mission:
    "1. Membangun ekosistem belajar bersama.\n2. Mengembangkan proyek dan layanan digital profesional.\n3. Menjaga tata kelola internal yang transparan dan adil.",
  email: "hello@glinesha.org",
  phone: "+62 812-0000-0000",
  address: "Bandar Lampung, Indonesia",
  instagram_url: "",
  linkedin_url: "",
  github_url: "",
  youtube_url: "",
};

export interface PublicHistoryItem {
  id: string;
  year: string;
  title: string;
  description: string | null;
  milestone_date: string | null;
}

export interface PublicStructureItem {
  id: string;
  full_name: string;
  position: string;
  division: string | null;
  period: string | null;
  bio: string | null;
  photo_url: string | null;
}

export interface PublicServiceItem {
  id: string;
  slug: string | null;
  title: string;
  category: string | null;
  short_description: string | null;
  description: string | null;
  price_label: string | null;
  is_featured: boolean;
}

export interface PublicLearningItem {
  id: string;
  slug: string | null;
  title: string;
  category: string | null;
  level: string | null;
  schedule_info: string | null;
  mentor_name: string | null;
  description: string | null;
  status: string | null;
}

export interface PublicAchievementItem {
  id: string;
  year: string;
  title: string;
  category: string | null;
  organizer: string | null;
  recipient: string | null;
  description: string | null;
  image_url: string | null;
}

export interface PublicActivityItem {
  id: string;
  slug: string | null;
  title: string;
  category: string | null;
  event_date: string | null;
  location: string | null;
  summary: string | null;
  content: string | null;
  cover_image_url: string | null;
  status: string | null;
}

export interface PublicGalleryItem {
  id: string;
  title: string;
  category: string | null;
  image_url: string | null;
  caption: string | null;
  taken_at: string | null;
}

async function getPublicSupabase() {
  await io();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  return createSupabaseClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export async function getPublicSettings(): Promise<SiteSettingsValues> {
  const supabase = await getPublicSupabase();
  if (!supabase) return DEFAULT_PUBLIC_SETTINGS;

  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "general")
    .maybeSingle();

  return {
    ...DEFAULT_PUBLIC_SETTINGS,
    ...((data?.value as Partial<SiteSettingsValues> | null) ?? {}),
  };
}

export async function getPublicHistory(): Promise<PublicHistoryItem[]> {
  const supabase = await getPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("community_history")
    .select("id, year, title, description, milestone_date")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("year", { ascending: true });

  return (data ?? []) as PublicHistoryItem[];
}

export async function getPublicStructure(): Promise<PublicStructureItem[]> {
  const supabase = await getPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("organization_structure")
    .select("id, full_name, position, division, period, bio, photo_url")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  return (data ?? []) as PublicStructureItem[];
}

export async function getPublicServices(): Promise<PublicServiceItem[]> {
  const supabase = await getPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("services")
    .select(
      "id, slug, title, category, short_description, description, price_label, is_featured"
    )
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true });

  return (data ?? []) as PublicServiceItem[];
}

export async function getPublicLearningPrograms(): Promise<
  PublicLearningItem[]
> {
  const supabase = await getPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("learning_programs")
    .select(
      "id, slug, title, category, level, schedule_info, mentor_name, description, status"
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  return (data ?? []) as PublicLearningItem[];
}

export async function getPublicAchievements(): Promise<
  PublicAchievementItem[]
> {
  const supabase = await getPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("achievements")
    .select(
      "id, year, title, category, organizer, recipient, description, image_url"
    )
    .eq("is_published", true)
    .order("year", { ascending: false })
    .order("sort_order", { ascending: true });

  return (data ?? []) as PublicAchievementItem[];
}

export async function getPublicActivities(): Promise<PublicActivityItem[]> {
  const supabase = await getPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("activities")
    .select(
      "id, slug, title, category, event_date, location, summary, content, cover_image_url, status"
    )
    .eq("is_published", true)
    .order("event_date", { ascending: false, nullsFirst: false });

  return (data ?? []) as PublicActivityItem[];
}

export async function getPublicGallery(): Promise<PublicGalleryItem[]> {
  const supabase = await getPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("gallery_items")
    .select("id, title, category, image_url, caption, taken_at")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("taken_at", { ascending: false, nullsFirst: false });

  return (data ?? []) as PublicGalleryItem[];
}

export async function getPublicLearningProgramBySlug(
  slug: string
): Promise<PublicLearningItem | null> {
  const supabase = await getPublicSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("learning_programs")
    .select(
      "id, slug, title, category, level, schedule_info, mentor_name, description, status"
    )
    .eq("is_published", true)
    .eq("slug", slug)
    .maybeSingle();

  return (data as PublicLearningItem | null) ?? null;
}

export async function getPublicActivityBySlug(
  slug: string
): Promise<PublicActivityItem | null> {
  const supabase = await getPublicSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("activities")
    .select(
      "id, slug, title, category, event_date, location, summary, content, cover_image_url, status"
    )
    .eq("is_published", true)
    .eq("slug", slug)
    .maybeSingle();

  return (data as PublicActivityItem | null) ?? null;
}

export async function getPublicServiceBySlug(
  slug: string
): Promise<PublicServiceItem | null> {
  const supabase = await getPublicSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("services")
    .select(
      "id, slug, title, category, short_description, description, price_label, is_featured"
    )
    .eq("is_published", true)
    .eq("slug", slug)
    .maybeSingle();

  return (data as PublicServiceItem | null) ?? null;
}