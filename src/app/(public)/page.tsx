import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  Code2,
  Compass,
  Layers,
  Palette,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import {
  GlineshaHeroVisual,
  GlineshaMarquee,
  RevealSection,
  SwappingHeadline,
} from "@/components/public/glinesha-motion";
import {
  getPublicAchievements,
  getPublicActivities,
  getPublicLearningPrograms,
  getPublicServices,
  getPublicSettings,
  getPublicStructure,
} from "@/services/public-content.service";

const SIGNATURE_SERVICES_FALLBACK = [
  {
    id: "sig-web",
    category: "Web & Sistem",
    title: "Pengembangan Web & Aplikasi",
    short_description:
      "Arsitektur modern berbasis Next.js & cloud database yang cepat, aman, dan mudah dikelola.",
    price_label: "Kolaborasi Proyek",
    is_featured: true,
  },
  {
    id: "sig-uiux",
    category: "Desain & Brand",
    title: "UI/UX & Identitas Visual",
    short_description:
      "Perancangan antarmuka intuitif, design system konsisten, dan karakter visual yang kuat.",
    price_label: "Kustom Sesuai Skala",
    is_featured: false,
  },
  {
    id: "sig-research",
    category: "Riset & Edukasi",
    title: "Workshop & Riset Digital",
    short_description:
      "Pendampingan teknis, pelatihan terarah, dan kolaborasi riset teknologi bersama tim GLINESHA.",
    price_label: "Kemitraan Komunitas",
    is_featured: false,
  },
];

const GLINESHA_VALUES = [
  {
    code: "01",
    title: "Kolaborasi Lintas Disiplin",
    desc: "Menggabungkan developer, desainer, dan peneliti muda dalam satu ruang karya yang saling menguatkan.",
    icon: Layers,
  },
  {
    code: "02",
    title: "Karya Nyata & Terukur",
    desc: "Setiap ide diuji melalui proyek digital, studi kasus, dan publikasi yang memberi dampak langsung.",
    icon: Code2,
  },
  {
    code: "03",
    title: "Estetika & Presisi",
    desc: "Menjaga kerapian antarmuka, kualitas kode, serta pengalaman pengguna pada setiap deliverable.",
    icon: Palette,
  },
  {
    code: "04",
    title: "Budaya Belajar Terbuka",
    desc: "Study group berkala, dokumentasi notulensi rapi, dan rotasi peran agar seluruh anggota bertumbuh.",
    icon: Compass,
  },
];

async function HomeContent() {
  const [settings, services, programs, activities, achievements, structure] =
    await Promise.all([
      getPublicSettings(),
      getPublicServices(),
      getPublicLearningPrograms(),
      getPublicActivities(),
      getPublicAchievements(),
      getPublicStructure(),
    ]);

  const displayedServices =
    services.length > 0 ? services.slice(0, 3) : SIGNATURE_SERVICES_FALLBACK;
  const topPrograms = programs.slice(0, 3);
  const topActivities = activities.slice(0, 3);
  const topAchievements = achievements.slice(0, 3);
  const memberCount = structure.length > 0 ? structure.length : 9;

  return (
    <div className="relative z-10 bg-[#08090D] font-sans text-[#F4F6FA]">
      {/* HERO SECTION — Deep Black 60% dengan glow halus Steel Blue */}
      <section
        className="relative overflow-hidden border-b border-[#29354B] bg-[#08090D]"
        style={{
          backgroundImage:
            "radial-gradient(480px circle at 12% 14%, rgba(63, 82, 129, 0.25), transparent 65%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(170,184,213,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(170,184,213,0.05) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <Badge className="inline-flex items-center gap-1.5 rounded-full border border-[#29354B] bg-[#151D2C] px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#AAB8D5] hover:bg-[#263858] sm:text-[11px]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#AAB8D5]" />
              Komunitas Digital Multidisiplin
            </Badge>

            <h1 className="mt-5 font-heading text-[1.7rem] font-bold leading-[1.15] tracking-tight text-[#F4F6FA] sm:text-[2.6rem] lg:text-[2.95rem]">
              <span className="block">{settings.community_name} — Ruang</span>
              <SwappingHeadline />
            </h1>

            <p className="mt-4 max-w-xl font-sans text-sm leading-relaxed text-[#B8BEC9] sm:text-base">
              {settings.about_short}
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:flex sm:items-center">
              <Button
                asChild
                className="group glinesha-glow h-11 w-full rounded-xl! bg-[#3F5281] px-5 font-sans text-xs font-semibold text-[#F4F6FA] transition-colors hover:bg-[#536A9B] sm:w-auto sm:px-6 sm:text-sm"
              >
                <Link href="/services">
                  Jelajahi Layanan
                  <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-11 w-full rounded-xl! border-[#29354B] bg-[#151D2C] px-5 font-sans text-xs font-semibold text-[#F4F6FA] transition-colors hover:border-[#536A9B] hover:bg-[#263858] hover:text-[#F4F6FA] sm:w-auto sm:px-6 sm:text-sm"
              >
                <Link href="/about">Kenali GLINESHA</Link>
              </Button>
            </div>

            <div className="mt-7 flex flex-col gap-2 border-t border-[#29354B] pt-4 font-sans text-xs text-[#B8BEC9] sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:pt-5">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3F5281]" />
                {settings.tagline}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#AAB8D5]" />
                Terbuka untuk Kemitraan &amp; Kolaborasi
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <GlineshaHeroVisual
              memberCount={memberCount}
              serviceCount={services.length}
              programCount={programs.length}
              achievementCount={achievements.length}
            />
          </div>
        </div>
      </section>

      <GlineshaMarquee />

      {/* KARAKTER GLINESHA — Band #08090D */}
      <section className="cv-auto bg-[#08090D] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#AAB8D5]">
                  // Karakter GLINESHA
                </p>
                <h2 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-[#F4F6FA] sm:text-3xl">
                  Cara Kami Berkarya &amp; Bertumbuh
                </h2>
              </div>
              <p className="max-w-md font-sans text-xs leading-relaxed text-[#B8BEC9] sm:text-sm">
                Empat prinsip kerja yang menjadi ciri khas setiap proyek, forum
                belajar, dan tata kelola internal komunitas kami.
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 lg:grid-cols-4">
              {GLINESHA_VALUES.map((val) => {
                const Icon = val.icon;
                return (
                  <div
                    key={val.code}
                    className="group flex h-full flex-col rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 transition-colors duration-200 hover:border-[#536A9B]"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#263858] text-[#AAB8D5] transition-colors group-hover:bg-[#3F5281] group-hover:text-[#F4F6FA]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-medium tabular-nums text-[#989898]">
                        {val.code}
                      </span>
                    </div>
                    <h3 className="mt-4 font-heading text-sm font-semibold text-[#F4F6FA] sm:text-base">
                      {val.title}
                    </h3>
                    <p className="mt-2 font-sans text-xs leading-relaxed text-[#B8BEC9]">
                      {val.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* LAYANAN UNGGULAN — Band Midnight Navy #111827 */}
      <section className="cv-auto border-t border-[#29354B] bg-[#111827] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#AAB8D5]">
                  <Briefcase className="h-3.5 w-3.5 text-[#AAB8D5]" />
                  Layanan Kami
                </p>
                <h2 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-[#F4F6FA] sm:text-3xl">
                  Solusi Digital &amp; Kreatif GLINESHA
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#AAB8D5] transition-colors hover:text-[#F4F6FA] sm:text-sm"
              >
                Semua Layanan <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 grid gap-5 sm:mt-8 md:grid-cols-3">
              {displayedServices.map((srv) => (
                <article
                  key={srv.id}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 transition-colors duration-200 hover:border-[#536A9B] sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {srv.category && (
                        <Badge className="rounded-md bg-[#263858] font-mono text-[10px] font-medium uppercase tracking-wide text-[#AAB8D5]">
                          {srv.category}
                        </Badge>
                      )}
                      {srv.is_featured && (
                        <Badge className="rounded-md bg-[#3F5281] font-mono text-[10px] font-medium uppercase tracking-wide text-[#F4F6FA]">
                          Unggulan
                        </Badge>
                      )}
                    </div>
                    <h3 className="mt-3.5 font-heading text-base font-semibold text-[#F4F6FA] sm:text-lg">
                      {srv.title}
                    </h3>
                    {srv.short_description && (
                      <p className="mt-2 font-sans text-xs leading-relaxed text-[#B8BEC9] sm:text-sm">
                        {srv.short_description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#29354B] pt-3.5 flex-wrap gap-2">
                    <span className="font-mono text-[11px] font-medium text-[#989898]">
                      {srv.price_label ?? "Diskusikan Kebutuhan"}
                    </span>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#F4F6FA] transition-colors group-hover:text-[#AAB8D5]"
                    >
                      Konsultasi <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* PROGRAM BELAJAR & KEGIATAN — Band #08090D */}
      <section className="cv-auto border-t border-[#29354B] bg-[#08090D] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="grid gap-5 lg:grid-cols-2 lg:gap-6">
            <div className="flex h-full flex-col rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="inline-flex items-center gap-2 font-heading text-lg font-bold text-[#F4F6FA]">
                  <BookOpen className="h-5 w-5 text-[#AAB8D5]" />
                  Program Belajar
                </h2>
                <Link
                  href="/learning"
                  className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#AAB8D5] transition-colors hover:text-[#F4F6FA]"
                >
                  Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {topPrograms.length === 0 ? (
                <div className="mt-4 flex-1 rounded-xl border border-[#29354B] bg-[#111827] p-4">
                  <Badge className="rounded-md bg-[#263858] font-mono text-[10px] font-medium uppercase tracking-wide text-[#AAB8D5]">
                    Study Group Internal
                  </Badge>
                  <h3 className="mt-2.5 font-heading text-sm font-semibold text-[#F4F6FA] sm:text-base">
                    Kurikulum Belajar &amp; Mentoring Berkala
                  </h3>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#B8BEC9]">
                    Sesi eksplorasi Full-Stack Web, UI/UX Design System, dan
                    riset teknologi bersama mentor internal GLINESHA.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {topPrograms.map((prog) => (
                    <div
                      key={prog.id}
                      className="rounded-xl border border-[#29354B] bg-[#111827] p-4 transition-colors hover:border-[#536A9B]"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-heading text-sm font-semibold text-[#F4F6FA]">
                          {prog.title}
                        </h3>
                        {prog.level && (
                          <Badge className="shrink-0 rounded-md bg-[#263858] font-mono text-[10px] text-[#AAB8D5]">
                            {prog.level}
                          </Badge>
                        )}
                      </div>
                      {prog.schedule_info && (
                        <p className="mt-1 font-mono text-[11px] font-medium text-[#AAB8D5]">
                          {prog.schedule_info}
                        </p>
                      )}
                      {prog.description && (
                        <p className="mt-1.5 line-clamp-2 font-sans text-xs text-[#B8BEC9]">
                          {prog.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex h-full flex-col rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="inline-flex items-center gap-2 font-heading text-lg font-bold text-[#F4F6FA]">
                  <Calendar className="h-5 w-5 text-[#AAB8D5]" />
                  Kegiatan Terbaru
                </h2>
                <Link
                  href="/activities"
                  className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#AAB8D5] transition-colors hover:text-[#F4F6FA]"
                >
                  Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {topActivities.length === 0 ? (
                <div className="mt-4 flex-1 rounded-xl border border-[#29354B] bg-[#111827] p-4">
                  <Badge className="rounded-md bg-[#263858] font-mono text-[10px] font-medium uppercase tracking-wide text-[#AAB8D5]">
                    Agenda Komunitas
                  </Badge>
                  <h3 className="mt-2.5 font-heading text-sm font-semibold text-[#F4F6FA] sm:text-base">
                    Workshop, Meetup &amp; Sprint Kolaborasi
                  </h3>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#B8BEC9]">
                    Pantau agenda diskusi terbuka, demo karya anggota, dan
                    kegiatan kolaboratif publik GLINESHA terbaru.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {topActivities.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-xl border border-[#29354B] bg-[#111827] p-4 transition-colors hover:border-[#536A9B]"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-heading text-sm font-semibold text-[#F4F6FA]">
                          {act.title}
                        </h3>
                        {act.event_date && (
                          <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-[#AAB8D5]">
                            {act.event_date}
                          </span>
                        )}
                      </div>
                      {act.location && (
                        <p className="mt-1 font-sans text-xs text-[#989898]">
                          {act.location}
                        </p>
                      )}
                      {act.summary && (
                        <p className="mt-1.5 line-clamp-2 font-sans text-xs text-[#B8BEC9]">
                          {act.summary}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* PRESTASI & CTA AKHIR — Band Midnight Navy #111827 */}
      <section className="cv-auto border-t border-[#29354B] bg-[#111827] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealSection>
            {topAchievements.length > 0 && (
              <div className="mb-10 sm:mb-12">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#AAB8D5]">
                      <Award className="h-3.5 w-3.5" />
                      Pencapaian Komunitas
                    </p>
                    <h2 className="mt-1.5 font-heading text-2xl font-bold text-[#F4F6FA]">
                      Prestasi &amp; Karya Terkini
                    </h2>
                  </div>
                  <Link
                    href="/achievements"
                    className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#AAB8D5] transition-colors hover:text-[#F4F6FA] sm:text-sm"
                  >
                    Semua Prestasi <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-3 md:gap-5">
                  {topAchievements.map((ach) => (
                    <div
                      key={ach.id}
                      className="flex h-full flex-col rounded-2xl border border-[#29354B] bg-[#151D2C] p-5 transition-colors hover:border-[#536A9B]"
                    >
                      <Badge className="w-fit rounded-md bg-[#3F5281] font-mono text-[11px] tabular-nums text-[#F4F6FA]">
                        {ach.year}
                      </Badge>
                      <h3 className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
                        {ach.title}
                      </h3>
                      {ach.organizer && (
                        <p className="mt-1 font-mono text-[11px] font-medium text-[#AAB8D5]">
                          {ach.organizer}
                        </p>
                      )}
                      {ach.description && (
                        <p className="mt-2 line-clamp-3 font-sans text-xs leading-relaxed text-[#B8BEC9]">
                          {ach.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div
              className="glinesha-glow relative overflow-hidden rounded-2xl border border-[#3F5281]/70 bg-[#151D2C] p-6 sm:rounded-3xl sm:p-10"
              style={{
                backgroundImage:
                  "radial-gradient(380px circle at 92% 20%, rgba(63, 82, 129, 0.25), transparent 65%)",
              }}
            >
              <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center sm:gap-6">
                <div>
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#AAB8D5]">
                    // Mari Berkolaborasi
                  </p>
                  <h3 className="mt-1.5 font-heading text-xl font-bold text-[#F4F6FA] sm:text-2xl">
                    Wujudkan Proyek &amp; Gagasan Bersama{" "}
                    {settings.community_name}
                  </h3>
                  <p className="mt-2 max-w-xl font-sans text-xs leading-relaxed text-[#B8BEC9] sm:text-sm">
                    Diskusikan kebutuhan proyek digital, kemitraan acara, atau
                    program pembelajaran bersama tim multidisiplin kami.
                  </p>
                </div>
                <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:gap-3">
                  <Button
                    asChild
                    className="h-10 rounded-xl! bg-[#3F5281] px-5 font-sans text-xs font-semibold text-[#F4F6FA] transition-colors hover:bg-[#536A9B] sm:h-11 sm:px-6 sm:text-sm"
                  >
                    <Link href="/contact">Hubungi Kami</Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-10 rounded-xl! border-[#29354B] bg-[#263858] px-4 font-sans text-xs font-semibold text-[#F4F6FA] transition-colors hover:border-[#536A9B] hover:bg-[#3F5281] hover:text-[#F4F6FA] sm:h-11 sm:px-5 sm:text-sm"
                  >
                    <Link href="/structure">
                      <Users className="mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      Kenali Tim
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}