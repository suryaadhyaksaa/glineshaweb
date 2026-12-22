import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireActiveMember } from "@/lib/auth/rbac";
import {
  AnnouncementsManager,
  type AnnouncementCategory,
  type AnnouncementItemView,
} from "@/components/admin/announcements-manager";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Pengumuman Internal",
};

async function MemberAnnouncementsContent() {
  await requireActiveMember("/dashboard/announcements");
  const supabase = await createClient();

  const { data } = await supabase
    .from("announcements")
    .select(
      `
      id, title, content, category, is_pinned, is_published, published_at,
      author:profiles!announcements_author_id_fkey(full_name)
    `
    )
    .eq("is_published", true)
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false });

  const items: AnnouncementItemView[] = (data ?? []).map((a) => {
    const author = Array.isArray(a.author) ? a.author[0] : a.author;
    return {
      id: a.id,
      title: a.title,
      content: a.content,
      category: (a.category as AnnouncementCategory) ?? "general",
      isPinned: a.is_pinned,
      isPublished: a.is_published,
      publishedAt: a.published_at,
      authorName: author?.full_name ?? "Pengurus GLINESHA",
    };
  });

  return <AnnouncementsManager items={items} isAdmin={false} />;
}

export default function MemberAnnouncementsPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <MemberAnnouncementsContent />
    </Suspense>
  );
}