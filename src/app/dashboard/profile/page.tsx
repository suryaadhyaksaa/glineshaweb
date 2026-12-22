import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireActiveMember } from "@/lib/auth/rbac";
import { getRotationOverview } from "@/services/rotation.service";
import {
  MemberProfileForm,
  type MemberSelfProfileData,
} from "@/components/dashboard/member-profile-form";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Profil Saya",
};

async function MemberProfileContent() {
  const profile = await requireActiveMember("/dashboard/profile");
  const supabase = await createClient();

  const [{ data: rawProfile }, { data: orgRow }, rotationOverview] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", profile.id).single(),
      supabase
        .from("organization_structure")
        .select("*")
        .eq("profile_id", profile.id)
        .maybeSingle(),
      getRotationOverview(supabase),
    ]);

  const inPjr = Boolean(
    rotationOverview.pjrCycle?.queue.some((q) => q.member_id === profile.id)
  );
  const inNotulen = Boolean(
    rotationOverview.notulenCycle?.queue.some((q) => q.member_id === profile.id)
  );

  const p = (rawProfile ?? profile) as Record<string, unknown>;

  const initialData: MemberSelfProfileData = {
    email: String(p.email ?? profile.email ?? ""),
    role: String(p.role ?? profile.role ?? "member"),
    memberNumber:
      typeof p.member_number === "number" ? p.member_number : null,
    fullName: String(p.full_name ?? orgRow?.full_name ?? ""),
    position: String(p.position ?? orgRow?.position ?? "Anggota Inti"),
    division: String(p.division ?? orgRow?.division ?? ""),
    period: String(p.period ?? orgRow?.period ?? "2025–2026"),
    phone: String(p.phone ?? ""),
    bio: String(p.bio ?? orgRow?.bio ?? ""),
    avatarUrl: String(p.avatar_url ?? orgRow?.photo_url ?? ""),
    includeInRotation: Boolean(p.include_in_rotation ?? true),
    showInPublicStructure: Boolean(
      p.show_in_public_structure ?? orgRow?.is_published ?? true
    ),
    isSyncedToStructure: Boolean(orgRow),
    activeRotationCount: (inPjr ? 1 : 0) + (inNotulen ? 1 : 0),
  };

  return <MemberProfileForm initialData={initialData} />;
}

export default function MemberProfilePage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <MemberProfileContent />
    </Suspense>
  );
}