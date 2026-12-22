import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  MinutesManager,
  type MeetingMinuteItem,
} from "@/components/admin/minutes-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Meeting Minutes",
};

async function AdminMinutesContent() {
  await requireAdmin("/admin/minutes");
  const supabase = await createClient();

  const { data: meetings } = await supabase
    .from("meetings")
    .select(
      `
      id, meeting_code, title, meeting_date, status,
      meeting_assignments(
        role_type,
        member:profiles!meeting_assignments_member_id_fkey(full_name)
      ),
      meeting_minutes(
        id, summary, discussion_points, decisions, next_steps, status, updated_at,
        editor:profiles!meeting_minutes_updated_by_fkey(full_name)
      )
    `
    )
    .order("meeting_date", { ascending: false });

  const items: MeetingMinuteItem[] = (meetings ?? []).map((m) => {
    const assignments = Array.isArray(m.meeting_assignments)
      ? m.meeting_assignments
      : [];
    const pjr = assignments.find((a) => a.role_type === "pjr");
    const notulen = assignments.find((a) => a.role_type === "notulen");
    const pjrProfile = pjr
      ? Array.isArray(pjr.member)
        ? pjr.member[0]
        : pjr.member
      : null;
    const notulenProfile = notulen
      ? Array.isArray(notulen.member)
        ? notulen.member[0]
        : notulen.member
      : null;

    const rawMin = Array.isArray(m.meeting_minutes)
      ? m.meeting_minutes[0]
      : m.meeting_minutes;
    const editor = rawMin
      ? Array.isArray(rawMin.editor)
        ? rawMin.editor[0]
        : rawMin.editor
      : null;

    return {
      meetingId: m.id,
      meetingCode: m.meeting_code,
      meetingTitle: m.title,
      meetingDate: m.meeting_date,
      meetingStatus: m.status,
      pjrName: pjrProfile?.full_name ?? null,
      notulenName: notulenProfile?.full_name ?? null,
      canEdit: true,
      minute: rawMin
        ? {
            id: rawMin.id,
            summary: rawMin.summary ?? "",
            discussionPoints: rawMin.discussion_points ?? "",
            decisions: rawMin.decisions ?? "",
            nextSteps: rawMin.next_steps ?? "",
            status: rawMin.status === "published" ? "published" : "draft",
            updatedAt: rawMin.updated_at,
            editorName: editor?.full_name ?? null,
          }
        : null,
    };
  });

  return (
    <MinutesManager
      items={items}
      title="Meeting Minutes (Notulensi Internal)"
      subtitle="Kelola, review, dan terbitkan notulensi hasil rapat internal GLINESHA."
      showDrafts
    />
  );
}

export default function AdminMinutesPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminMinutesContent />
    </Suspense>
  );
}