import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  MeetingsManager,
  type AdminMeetingView,
  type MeetingAssignmentView,
} from "@/components/admin/meetings-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Meeting Schedule",
};

async function AdminMeetingsContent() {
  await requireAdmin("/admin/meetings");
  const supabase = await createClient();

  const [{ data: meetingsData }, { data: membersData }] = await Promise.all([
    supabase
      .from("meetings")
      .select(
        `
        id, meeting_code, title, description, agenda, meeting_date, start_time, end_time,
        location_type, location_detail, meeting_link, status, is_public_summary,
        meeting_assignments(
          role_type, member_id, is_manual_override, override_reason,
          member:profiles!meeting_assignments_member_id_fkey(full_name)
        )
      `
      )
      .order("meeting_date", { ascending: false })
      .order("start_time", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, full_name, member_number")
      .eq("is_active", true)
      .order("member_number", { ascending: true, nullsFirst: false }),
  ]);

  const meetings: AdminMeetingView[] = (meetingsData ?? []).map((m) => {
    const rawAssignments = Array.isArray(m.meeting_assignments)
      ? m.meeting_assignments
      : [];

    const assignments: MeetingAssignmentView[] = rawAssignments.map((a) => {
      const profile = Array.isArray(a.member) ? a.member[0] : a.member;
      return {
        role_type: a.role_type,
        member_id: a.member_id,
        is_manual_override: a.is_manual_override,
        override_reason: a.override_reason,
        member_name: profile?.full_name ?? "Anggota",
      };
    });

    return {
      id: m.id,
      meeting_code: m.meeting_code,
      title: m.title,
      description: m.description,
      agenda: m.agenda,
      meeting_date: m.meeting_date,
      start_time: m.start_time,
      end_time: m.end_time,
      location_type: m.location_type,
      location_detail: m.location_detail,
      meeting_link: m.meeting_link,
      status: m.status,
      is_public_summary: m.is_public_summary,
      assignments,
    };
  });

  return (
    <MeetingsManager
      meetings={meetings}
      activeMembers={membersData ?? []}
    />
  );
}

export default function AdminMeetingsPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminMeetingsContent />
    </Suspense>
  );
}