import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import {
  AuditLogsViewer,
  type AuditLogItem,
} from "@/components/admin/audit-logs-viewer";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = { title: "Audit Logs" };

async function AdminAuditLogsContent() {
  await requireAdmin("/admin/audit-logs");
  const supabase = await createClient();

  const { data } = await supabase
    .from("audit_logs")
    .select("id, actor_email, action, entity_type, entity_id, metadata, created_at")
    .order("created_at", { ascending: false })
    .limit(150);

  return <AuditLogsViewer logs={(data ?? []) as AuditLogItem[]} />;
}

export default function AdminAuditLogsPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminAuditLogsContent />
    </Suspense>
  );
}