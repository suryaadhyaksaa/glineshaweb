import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/rbac";
import { getRotationOverview } from "@/services/rotation.service";
import { RotationManager } from "@/components/admin/rotation-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Rotation Management",
};

async function AdminRotationContent() {
  await requireAdmin("/admin/rotation");
  const supabase = await createClient();

  const [{ pjrCycle, notulenCycle, historyCycles }, { count: eligibleCount }] =
    await Promise.all([
      getRotationOverview(supabase),
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true)
        .eq("include_in_rotation", true),
    ]);

  return (
    <RotationManager
      pjrCycle={pjrCycle}
      notulenCycle={notulenCycle}
      historyCycles={historyCycles}
      eligibleMemberCount={eligibleCount ?? 0}
    />
  );
}

export default function AdminRotationPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <AdminRotationContent />
    </Suspense>
  );
}