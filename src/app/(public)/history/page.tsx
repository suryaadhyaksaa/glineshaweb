import { Suspense } from "react";
import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import { getPublicHistory } from "@/services/public-content.service";

export const metadata = {
  title: "Sejarah Komunitas",
};

async function HistoryContent() {
  const items = await getPublicHistory();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Badge className="rounded-md bg-[#263858] text-[#F4F6FA]">
          <History className="mr-1.5 h-3.5 w-3.5" />
          Lini Masa GLINESHA
        </Badge>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#F4F6FA]">
          Sejarah & Perjalanan Komunitas
        </h1>
        <p className="text-sm text-[#B8BEC9]">
          Rekam jejak pertumbuhan, inisiatif, dan pencapaian penting komunitas
          dari waktu ke waktu.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center text-sm text-[#B8BEC9]">
          Belum ada catatan sejarah yang diterbitkan.
        </div>
      ) : (
        <ol className="relative space-y-6 border-l-2 border-[#29354B] pl-6">
          {items.map((item) => (
            <li
              key={item.id}
              className="relative rounded-2xl border border-[#29354B] bg-[#151D2C] p-6"
            >
              <span className="absolute -left-[33px] top-6 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#3F5281]" />
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="rounded-md bg-[#263858] text-white">
                  {item.year}
                </Badge>
                {item.milestone_date && (
                  <span className="font-mono text-xs text-[#B8BEC9]">
                    {item.milestone_date}
                  </span>
                )}
              </div>
              <h2 className="mt-3 font-heading text-lg font-bold text-[#F4F6FA]">
                {item.title}
              </h2>
              {item.description && (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#B8BEC9]">
                  {item.description}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <HistoryContent />
    </Suspense>
  );
}