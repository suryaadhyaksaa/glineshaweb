import { Suspense } from "react";
import { Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import { getPublicAchievements } from "@/services/public-content.service";

export const metadata = {
  title: "Prestasi & Penghargaan",
};

async function AchievementsContent() {
  const achievements = await getPublicAchievements();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Badge className="rounded-md bg-[#263858] text-[#F4F6FA]">
          <Award className="mr-1.5 h-3.5 w-3.5" />
          Rekam Prestasi
        </Badge>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#F4F6FA]">
          Prestasi & Pencapaian GLINESHA
        </h1>
        <p className="max-w-2xl text-sm text-[#B8BEC9]">
          Apresiasi atas karya, kompetisi, dan kontribusi nyata anggota komunitas.
        </p>
      </div>

      {achievements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center text-sm text-[#B8BEC9]">
          Belum ada data prestasi yang diterbitkan.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {achievements.map((ach) => (
            <article
              key={ach.id}
              className="overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C]"
            >
              {ach.image_url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img loading="lazy" decoding="async"
                  src={ach.image_url}
                  alt={ach.title}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="rounded-md bg-[#263858] text-xs text-white">
                    {ach.year}
                  </Badge>
                  {ach.category && (
                    <Badge className="rounded-md bg-[#263858] text-[11px] text-[#F4F6FA]">
                      {ach.category}
                    </Badge>
                  )}
                </div>

                <h2 className="mt-3 font-heading text-lg font-bold text-[#F4F6FA]">
                  {ach.title}
                </h2>
                {ach.organizer && (
                  <p className="mt-1 text-xs font-semibold text-[#AAB8D5]">
                    {ach.organizer}
                  </p>
                )}
                {ach.recipient && (
                  <p className="mt-0.5 text-xs text-[#B8BEC9]">
                    Peraih: {ach.recipient}
                  </p>
                )}
                {ach.description && (
                  <p className="mt-2.5 text-xs leading-relaxed text-[#B8BEC9]">
                    {ach.description}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AchievementsPage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <AchievementsContent />
    </Suspense>
  );
}