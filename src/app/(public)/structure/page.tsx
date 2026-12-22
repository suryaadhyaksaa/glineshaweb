import { Suspense } from "react";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import {
  StructureShowcase,
  type StructureMemberItem,
} from "@/components/public/structure-showcase";
import { getPublicStructure } from "@/services/public-content.service";

function pickString(
  obj: Record<string, unknown>,
  keys: string[]
): string | null {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }
  return null;
}

function parseSkills(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }
  if (typeof raw === "string" && raw.trim().length > 0) {
    return raw
      .split(/[,;|]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function classifyCategory(
  position: string
): "Pimpinan Inti" | "Koordinator & Bidang" {
  const lower = position.toLowerCase();
  if (
    lower.includes("ketua") ||
    lower.includes("wakil") ||
    lower.includes("sekretaris") ||
    lower.includes("bendahara") ||
    lower.includes("founder") ||
    lower.includes("lead")
  ) {
    return "Pimpinan Inti";
  }
  return "Koordinator & Bidang";
}

function formatSocialUrl(
  val: string | null,
  prefix: string
): string | null {
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  return `${prefix}${val.replace(/^@/, "")}`;
}

async function StructureContent() {
  const rawMembers = await getPublicStructure();

  const members: StructureMemberItem[] = (rawMembers ?? []).map((item, idx) => {
    const record = item as unknown as Record<string, unknown>;
    const fullName =
      pickString(record, ["full_name", "name", "display_name"]) ??
      `Anggota ${idx + 1}`;
    const position =
      pickString(record, [
        "position",
        "position_title",
        "title",
        "community_position",
        "jabatan",
      ]) ?? "Anggota Inti";
    const category = classifyCategory(position);
    const division =
      pickString(record, ["division", "department", "bidang", "focus_area"]) ??
      (category === "Pimpinan Inti"
        ? "Pengurus Inti GLINESHA"
        : "Divisi & Kolaborasi");

    const avatarUrl = pickString(record, [
      "avatar_url",
      "photo_url",
      "image_url",
      "profile_image_url",
    ]);

    const bio =
      pickString(record, ["bio", "biodata", "short_bio", "description"]) ??
      `Berperan aktif sebagai ${position} dalam mendukung kolaborasi proyek dan pengembangan komunitas GLINESHA.`;

    const skills = parseSkills(record.skills ?? record.expertise ?? record.tags);
    const email = pickString(record, ["public_email", "email"]);

    const joinedRaw = pickString(record, ["batch", "generation", "joined_year"]);
    const createdAt = pickString(record, ["joined_at", "created_at"]);
    let joinedInfo = joinedRaw;
    if (!joinedInfo && createdAt) {
      const year = new Date(createdAt).getFullYear();
      if (!Number.isNaN(year) && year > 2000) {
        joinedInfo = `Bergabung ${year}`;
      }
    }

    return {
      id: String(record.id ?? `member-${idx + 1}`),
      orderNumber: String(idx + 1).padStart(2, "0"),
      fullName,
      position,
      division,
      category,
      avatarUrl,
      bio,
      skills,
      email,
      joinedInfo,
      instagramUrl: formatSocialUrl(
        pickString(record, ["instagram_url", "instagram"]),
        "https://instagram.com/"
      ),
      linkedinUrl: formatSocialUrl(
        pickString(record, ["linkedin_url", "linkedin"]),
        "https://linkedin.com/in/"
      ),
      githubUrl: formatSocialUrl(
        pickString(record, ["github_url", "github"]),
        "https://github.com/"
      ),
      portfolioUrl: formatSocialUrl(
        pickString(record, ["portfolio_url", "website_url", "website"]),
        "https://"
      ),
    };
  });

  return <StructureShowcase members={members} />;
}

export default function StructurePage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <StructureContent />
    </Suspense>
  );
}