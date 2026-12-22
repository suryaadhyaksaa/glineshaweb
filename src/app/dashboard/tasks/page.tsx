import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { isAdminRole, requireActiveMember } from "@/lib/auth/rbac";
import {
  TasksManager,
  type TaskItemView,
  type TaskPriority,
  type TaskStatus,
} from "@/components/admin/tasks-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Tugas Tindak Lanjut",
};

async function MemberTasksContent() {
  const profile = await requireActiveMember("/dashboard/tasks");
  const supabase = await createClient();

  const { data: tasksData } = await supabase
    .from("meeting_tasks")
    .select(
      `
      id, title, description, due_date, priority, status, assignee_id,
      assignee:profiles!meeting_tasks_assignee_id_fkey(full_name),
      meeting:meetings!meeting_tasks_meeting_id_fkey(title)
    `
    )
    .order("created_at", { ascending: false });

  const tasks: TaskItemView[] = (tasksData ?? []).map((t) => {
    const assignee = Array.isArray(t.assignee) ? t.assignee[0] : t.assignee;
    const meeting = Array.isArray(t.meeting) ? t.meeting[0] : t.meeting;
    return {
      id: t.id,
      title: t.title,
      description: t.description,
      dueDate: t.due_date,
      priority: (t.priority as TaskPriority) ?? "medium",
      status: (t.status as TaskStatus) ?? "todo",
      assigneeId: t.assignee_id,
      assigneeName: assignee?.full_name ?? "Belum ditetapkan",
      meetingTitle: meeting?.title ?? null,
    };
  });

  return (
    <TasksManager
      tasks={tasks}
      currentUserId={profile.id}
      isAdmin={isAdminRole(profile.role)}
    />
  );
}

export default function MemberTasksPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <MemberTasksContent />
    </Suspense>
  );
}