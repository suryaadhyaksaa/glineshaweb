import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import { MembersManager } from "@/components/admin/members-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";
import type { UserProfile } from "@/types/database";

export const metadata = {
  title: "Manajemen Anggota",
};

async function AdminMembersContent() {
  const currentProfile = await requireAdmin("/admin/members");
  const supabase = await createClient();

  const { data: members } = await supabase
    .from("profiles")
    .select("*")
    .order("member_number", { ascending: true, nullsFirst: false })
    .order("full_name", { ascending: true });

  return (
    <MembersManager
      members={(members ?? []) as UserProfile[]}
      currentUserRole={currentProfile.role}
    />
  );
}

export default function AdminMembersPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminMembersContent />
    </Suspense>
  );
}