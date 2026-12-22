import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Lock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/public/page-header";
import { LearningRegistrationForm } from "@/components/forms/learning-registration-form";
import { getPublicLearningProgramBySlug } from "@/services/content.service";

export default async function LearningDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await getPublicLearningProgramBySlug(slug);

  if (!program) {
    notFound();
  }

  return (
    <>
      <PageHeader
        eyebrow={program.format}
        title={program.title}
        description={program.description}
        parentBreadcrumb={{ label: "Pembelajaran", href: "/learning" }}
        breadcrumbCurrent={program.title}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
          <Link
            href="/learning"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8BEC9] hover:text-[#F4F6FA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Daftar Pembelajaran
          </Link>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-3xl border border-border bg-[#151D2C] p-7">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h2 className="font-heading text-xl font-bold text-[#F4F6FA]">
                    Kurikulum & Materi
                  </h2>
                  <Badge className="rounded-full bg-[#263858] text-[#F4F6FA]">
                    {program.statusLabel}
                  </Badge>
                </div>

                <div className="mt-4 space-y-2 text-xs text-[#B8BEC9]">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#AAB8D5]" />
                    {program.scheduleSummary}
                  </p>
                  <p className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-[#AAB8D5]" />
                    {program.mentorLabel}
                  </p>
                </div>

                <ul className="mt-6 space-y-2.5 border-t border-border pt-5">
                  {program.materials.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#B8BEC9]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#AAB8D5]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-6 rounded-2xl bg-[#08090D] p-4 text-xs text-[#B8BEC9]">
                  {program.documentationNote}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-border bg-[#151D2C] p-7">
                {program.registrationOpen ? (
                  <>
                    <h2 className="font-heading text-lg font-bold text-[#F4F6FA]">
                      Pendaftaran Peserta
                    </h2>
                    <p className="mt-1 text-xs text-[#B8BEC9]">
                      Program ini terbuka untuk pendaftaran peserta.
                    </p>
                    <div className="mt-5">
                      <LearningRegistrationForm
                        programSlug={program.slug}
                        programTitle={program.title}
                      />
                    </div>
                  </>
                ) : (
                  <div className="py-6 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#08090D] text-[#B8BEC9]">
                      <Lock className="h-5 w-5" />
                    </div>
                    <h2 className="mt-4 font-heading text-base font-bold text-[#F4F6FA]">
                      Pendaftaran Belum Dibuka
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#B8BEC9]">
                      Formulir pendaftaran akan muncul secara otomatis saat
                      Admin mengaktifkan status pendaftaran terbuka.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
