export interface AboutContent {
  profile: string;
  background: string;
  purpose: string;
  vision: string;
  missions: string[];
  values: { title: string; description: string }[];
  serviceFocus: string;
  learningFocus: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl?: string | null;
  benefits: string[];
  portfolioSummary: string;
  availability: "available" | "limited" | "unavailable" | "draft_cms";
  availabilityLabel: string;
  isPlaceholder?: boolean;
}

export interface LearningProgramItem {
  id: string;
  slug: string;
  title: string;
  format: string;
  description: string;
  materials: string[];
  scheduleSummary: string;
  mentorLabel: string;
  documentationNote: string;
  status: "open" | "ongoing" | "completed" | "upcoming" | "draft_cms";
  statusLabel: string;
  registrationOpen: boolean;
  isPlaceholder?: boolean;
}

export interface HistoryMilestone {
  id: string;
  yearLabel: string;
  title: string;
  category: string;
  summary: string;
  details: string;
  structureChangeNote?: string;
  imageCaption?: string;
  isPlaceholder?: boolean;
}

export interface PublicMemberProfile {
  id: string;
  slotNumber: number;
  fullName: string;
  positionTitle: string;
  shortBio: string;
  expertiseRole: string;
  membershipPeriod: string;
  avatarInitials: string;
  avatarUrl?: string | null;
  isPlaceholder?: boolean;
}

export interface OrgPositionNode {
  id: string;
  title: string;
  level: number;
  parentId: string | null;
  memberName: string;
  period: string;
  responsibilities: string;
  isPlaceholder?: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  yearLabel: string;
  category: string;
  description: string;
  additionalInfo: string;
  documentationLabel: string;
  isPlaceholder?: boolean;
}

export interface ActivityItem {
  id: string;
  title: string;
  category:
    | "Workshop"
    | "Diskusi"
    | "Pembelajaran"
    | "Proyek Jasa"
    | "Pertemuan Komunitas";
  dateLabel: string;
  summary: string;
  documentationNote: string;
  isPlaceholder?: boolean;
}

export interface PublicMeetingItem {
  id: string;
  meetingCode: string;
  title: string;
  meetingDateISO: string; // YYYY-MM-DD (Asia/Jakarta)
  timeRangeWIB: string;
  publicLocation: string;
  pjrName: string;
  notulisName: string;
  status: "scheduled" | "ongoing" | "completed" | "cancelled";
  statusLabel: string;
  isPlaceholder?: boolean;
}

export interface GalleryMediaItem {
  id: string;
  title: string;
  category: string;
  year: string;
  mediaType: "photo" | "video";
  caption: string;
  mediaUrl?: string | null;
  isPlaceholder?: boolean;
}
