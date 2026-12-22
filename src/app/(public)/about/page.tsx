import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, History, Target, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import {
  getPublicHistory,
  getPublicSettings,
  getPublicStructure,
} from "@/services/public-content.service";

export const metadata = {
  title: "Tentang GLINESHA",
};

async function AboutContent() {
  const [settings, history, structure] = await Promise.all([
    getPublicSettings(),
    getPublicHistory(),
    getPublicStructure(),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <Badge className="rounded-md bg-[#263858] text-[#F4F6FA]">
          Profil Komunitas
        </Badge>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#F4F6FA] sm:text-4xl">
          Tentang {settings.community_name}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-[#B8BEC9]">
          {settings.about_short}
        </p>
      </div>

      {/* Visi & Misi */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <h2 className="inline-flex items-center gap-2 font-heading text-lg font-bold text-[#F4F6FA]">
            <Target className="h-5 w-5 text-[#AAB8D5]" />
            Visi
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#B8BEC9]">
            {settings.vision}
          </p>
        </div>

        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <h2 className="inline-flex items-center gap-2 font-heading text-lg font-bold text-[#F4F6FA]">
            <Target className="h-5 w-5 text-[#AAB8D5]" />
            Misi
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#B8BEC9]">
            {settings.mission}
          </p>
        </div>
      </div>

      {/* Ringkasan Sejarah */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="inline-flex items-center gap-2 font-heading text-xl font-bold text-[#F4F6FA]">
            <History className="h-5 w-5 text-[#AAB8D5]" />
            Tonggak Sejarah
          </h2>
          <Link
            href="/history"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8D5] hover:underline"
          >
            Lini Masa Lengkap <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {history.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-6 text-sm text-[#B8BEC9]">
            Lini masa sejarah akan tampil setelah ditambahkan dari Admin Console.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {history.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5"
              >
                <Badge className="rounded-md bg-[#263858] text-white">
                  {item.year}
                </Badge>
                <h3 className="mt-3 font-heading text-base font-bold text-[#F4F6FA]">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8BEC9]">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Ringkasan Struktur */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="inline-flex items-center gap-2 font-heading text-xl font-bold text-[#F4F6FA]">
            <Users className="h-5 w-5 text-[#AAB8D5]" />
            Struktur Pengurus
          </h2>
          <Link
            href="/structure"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8D5] hover:underline"
          >
            Lihat Seluruh Tim <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {structure.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-6 text-sm text-[#B8BEC9]">
            Data struktur organisasi akan tampil setelah diterbitkan melalui Admin.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {structure.slice(0, 6).map((person) => (
              <div
                key={person.id}
                className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5"
              >
                <p className="font-heading text-base font-bold text-[#F4F6FA]">
                  {person.full_name}
                </p>
                <p className="text-xs font-semibold text-[#AAB8D5]">
                  {person.position}
                </p>
                {person.division && (
                  <p className="mt-1 text-xs text-[#B8BEC9]">{person.division}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <AboutContent />
    </Suspense>
  );
}