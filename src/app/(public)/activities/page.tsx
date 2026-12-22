import { Suspense } from "react";
import { Calendar, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import { getPublicActivities } from "@/services/public-content.service";

export const metadata = {
  title: "Kegiatan & Agenda",
};

async function ActivitiesContent() {
  const activities = await getPublicActivities();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Badge className="rounded-md bg-[#263858] text-[#F4F6FA]">
          <Calendar className="mr-1.5 h-3.5 w-3.5" />
          Agenda & Liputan
        </Badge>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#F4F6FA]">
          Kegiatan Komunitas GLINESHA
        </h1>
        <p className="max-w-2xl text-sm text-[#B8BEC9]">
          Rangkaian workshop, temu komunitas, diskusi terbuka, dan proyek
          kolaborasi publik.
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center text-sm text-[#B8BEC9]">
          Belum ada kegiatan publik yang diterbitkan.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {activities.map((act) => (
            <article
              key={act.id}
              className="overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C]"
            >
              {act.cover_image_url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img loading="lazy" decoding="async"
                  src={act.cover_image_url}
                  alt={act.title}
                  className="h-52 w-full object-cover"
                />
              )}
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2">
                  {act.category && (
                    <Badge className="rounded-md bg-[#263858] text-[11px] text-[#F4F6FA]">
                      {act.category}
                    </Badge>
                  )}
                  <Badge
                    className={
                      act.status === "completed"
                        ? "rounded-md bg-emerald-100 text-[11px] text-emerald-800"
                        : "rounded-md bg-[#3F5281] text-[11px] text-white"
                    }
                  >
                    {act.status === "completed" ? "Terlaksana" : "Akan Datang"}
                  </Badge>
                </div>

                <h2 className="mt-3 font-heading text-xl font-bold text-[#F4F6FA]">
                  {act.title}
                </h2>

                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#B8BEC9]">
                  {act.event_date && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#AAB8D5]" />
                      {act.event_date}
                    </span>
                  )}
                  {act.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#AAB8D5]" />
                      {act.location}
                    </span>
                  )}
                </div>

                {act.summary && (
                  <p className="mt-3 text-sm font-medium text-[#F4F6FA]">
                    {act.summary}
                  </p>
                )}

                {act.content && (
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#B8BEC9]">
                    {act.content}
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

export default function ActivitiesPage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <ActivitiesContent />
    </Suspense>
  );
}