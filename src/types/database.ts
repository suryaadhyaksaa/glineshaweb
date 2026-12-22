export type AppRole = "super_admin" | "admin" | "member";

export type MeetingStatus = "scheduled" | "ongoing" | "completed" | "cancelled";
export type RotationRoleType = "pjr" | "notulen";
export type RotationQueueStatus = "pending" | "assigned" | "completed" | "skipped";
export type AttendanceStatus = "hadir" | "izin" | "sakit" | "alfa";
export type TaskStatus = "todo" | "in_progress" | "done" | "cancelled";
export type TaskPriority = "low" | "medium" | "high";
export type InquiryStatus = "new" | "reviewing" | "contacted" | "accepted" | "closed";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  nickname: string | null;
  role: AppRole;
  avatar_url: string | null;
  bio: string | null;
  expertise: string[];
  phone: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  member_number: number | null;
  is_active: boolean;
  is_public: boolean;
  include_in_rotation: boolean;
  joined_at: string;
  created_at: string;
  updated_at: string;
}

export interface PublicMemberView {
  id: string;
  full_name: string;
  nickname: string | null;
  avatar_url: string | null;
  bio: string | null;
  expertise: string[];
  instagram_url: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  member_number: number | null;
  joined_at: string;
}

export interface PublicStatsView {
  active_members_count: number;
  published_services_count: number;
  learning_programs_count: number;
  achievements_count: number;
  completed_meetings_count: number;
}