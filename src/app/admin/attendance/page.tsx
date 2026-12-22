import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  AttendanceManager,
  type AttendanceStatus,
} from "@/components/admin/attendance-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Attendance Management",
};

async function AdminAttendanceContent() {
  await requireAdmin("/admin/attendance");
  const supabase = await createClient();

  const [{ data: meetings }, { data: members }, { data: records }] =
    await Promise.all([
      supabase
        .from("meetings")
        .select("id, meeting_code, title, meeting_date, status")
        .order("meeting_date", { ascending: false }),
      supabase
        .from("profiles")
        .select("id, full_name, member_number")
        .eq("is_active", true)
        .order("member_number", { ascending: true, nullsFirst: false })
        .order("full_name", { ascending: true }),
      supabase
        .from("meeting_attendance")
        .select("meeting_id, member_id, status, notes"),
    ]);

  return (
    <AttendanceManager
      meetings={meetings ?? []}
      members={members ?? []}
      records={(records ?? []).map((r) => ({
        meeting_id: r.meeting_id,
        member_id: r.member_id,
        status: r.status as AttendanceStatus,
        notes: r.notes,
      }))}
    />
  );
}

export default function AdminAttendancePage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminAttendanceContent />
    </Suspense>
  );
}