import { Suspense } from "react";
import { BookOpen, Clock, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import { getPublicLearningPrograms } from "@/services/public-content.service";

export const metadata = {
  title: "Program Pembelajaran",
};

const STATUS_LABEL: Record<string, string> = {
  upcoming: "Akan Datang",
  ongoing: "Sedang Berjalan",
  completed: "Selesai",
};

async function LearningContent() {
  const programs = await getPublicLearningPrograms();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Badge className="rounded-md bg-[#263858] text-[#F4F6FA]">
          <BookOpen className="mr-1.5 h-3.5 w-3.5" />
          Ekosistem Belajar
        </Badge>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#F4F6FA]">
          Program Pembelajaran GLINESHA
        </h1>
        <p className="max-w-2xl text-sm text-[#B8BEC9]">
          Study group terstruktur, kelas mentoring, dan sesi berbagi pengetahuan
          bersama praktisi komunitas.
        </p>
      </div>

      {programs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center text-sm text-[#B8BEC9]">
          Belum ada program belajar yang diterbitkan saat ini.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {programs.map((prog) => (
            <article
              key={prog.id}
              className="flex flex-col justify-between rounded-2xl border border-[#29354B] bg-[#151D2C] p-6"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {prog.level && (
                    <Badge className="rounded-md bg-[#263858] text-[11px] text-white">
                      {prog.level}
                    </Badge>
                  )}
                  {prog.category && (
                    <Badge className="rounded-md bg-[#263858] text-[11px] text-[#F4F6FA]">
                      {prog.category}
                    </Badge>
                  )}
                  {prog.status && (
                    <Badge className="rounded-md bg-emerald-100 text-[11px] text-emerald-800">
                      {STATUS_LABEL[prog.status] ?? prog.status}
                    </Badge>
                  )}
                </div>

                <h2 className="mt-3 font-heading text-lg font-bold text-[#F4F6FA]">
                  {prog.title}
                </h2>

                {prog.description && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#B8BEC9]">
                    {prog.description}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#29354B] pt-4 text-xs text-[#B8BEC9]">
                {prog.schedule_info && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#AAB8D5]" />
                    {prog.schedule_info}
                  </span>
                )}
                {prog.mentor_name && (
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#AAB8D5]" />
                    Mentor: <strong className="text-[#F4F6FA]">{prog.mentor_name}</strong>
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function LearningPage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <LearningContent />
    </Suspense>
  );
}