import {
  ABOUT_CMS_PLACEHOLDER,
  ACHIEVEMENTS_CMS_PLACEHOLDERS,
  ACTIVITIES_CMS_PLACEHOLDERS,
  CONTACT_CMS_PLACEHOLDER,
  GALLERY_CMS_PLACEHOLDERS,
  HISTORY_CMS_PLACEHOLDERS,
  LEARNING_CMS_PLACEHOLDERS,
  MEMBERS_CMS_PLACEHOLDERS,
  ORG_STRUCTURE_CMS_PLACEHOLDERS,
  PUBLIC_MEETINGS_CMS_PLACEHOLDERS,
  SERVICES_CMS_PLACEHOLDERS,
} from "@/lib/config/public-content";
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
 * Layer akses data publik Glinesha.
 * Tahap 2: Mengembalikan struktur blueprint CMS tanpa data fiktif.
 * Tahap 3: Query di setiap fungsi ini akan dihubungkan langsung ke Supabase PostgreSQL & public views.
 */

export async function getAboutContent(): Promise<AboutContent> {
  return ABOUT_CMS_PLACEHOLDER;
}

export async function getPublicServices(): Promise<ServiceItem[]> {
  return SERVICES_CMS_PLACEHOLDERS;
}

export async function getPublicServiceBySlug(
  slug: string,
): Promise<ServiceItem | null> {
  return SERVICES_CMS_PLACEHOLDERS.find((item) => item.slug === slug) ?? null;
}

export async function getPublicLearningPrograms(): Promise<
  LearningProgramItem[]
> {
  return LEARNING_CMS_PLACEHOLDERS;
}

export async function getPublicLearningProgramBySlug(
  slug: string,
): Promise<LearningProgramItem | null> {
  return LEARNING_CMS_PLACEHOLDERS.find((item) => item.slug === slug) ?? null;
}

export async function getCommunityHistory(): Promise<HistoryMilestone[]> {
  return HISTORY_CMS_PLACEHOLDERS;
}

export async function getPublicMembers(): Promise<PublicMemberProfile[]> {
  return MEMBERS_CMS_PLACEHOLDERS;
}

export async function getOrganizationStructure(): Promise<OrgPositionNode[]> {
  return ORG_STRUCTURE_CMS_PLACEHOLDERS;
}

export async function getPublicAchievements(): Promise<AchievementItem[]> {
  return ACHIEVEMENTS_CMS_PLACEHOLDERS;
}

export async function getPublicActivities(): Promise<ActivityItem[]> {
  return ACTIVITIES_CMS_PLACEHOLDERS;
}

export async function getPublicMeetings(): Promise<PublicMeetingItem[]> {
  return PUBLIC_MEETINGS_CMS_PLACEHOLDERS;
}

export async function getPublicGallery(): Promise<GalleryMediaItem[]> {
  return GALLERY_CMS_PLACEHOLDERS;
}

export async function getContactInfo() {
  return CONTACT_CMS_PLACEHOLDER;
}
