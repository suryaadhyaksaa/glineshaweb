import Link from "next/link";
import { ArrowRight, BookOpen, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/motion-primitives";
import { LEARNING_PREVIEW_PLACEHOLDERS } from "@/lib/config/site";

export function LearningPreview() {
  return (
    <section className="border-t border-border bg-[#151D2C] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <ScrollReveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#AAB8D5]">
              Bidang Pembelajaran
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#F4F6FA] sm:text-4xl">
              Program Pembelajaran & Workshop
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B8BEC9] sm:text-base">
              Kelas, sesi diskusi, dan materi pembelajaran komunitas akan tampil
              sesuai jadwal aktif yang dipublikasikan melalui dashboard.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-border bg-[#08090D] text-[#F4F6FA] hover:bg-[#263858]"
            >
              <Link href="/learning" className="inline-flex items-center gap-2">
                Jelajahi Pembelajaran
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </ScrollReveal>
        </div>

        <StaggerContainer className="mt-12 grid gap-6 lg:grid-cols-2">
          {LEARNING_PREVIEW_PLACEHOLDERS.map((program) => (
            <StaggerItem key={program.id}>
              <article className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-[#08090D] p-7 transition-all duration-300 hover:border-[#3F5281]/70 hover:bg-[#151D2C] hover:shadow-sm">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#B8BEC9]">
                      <BookOpen className="h-4 w-4 text-[#AAB8D5]" />
                      {program.category}
                    </span>
                    <Badge
                      variant="outline"
                      className="rounded-full border-[#3F5281]/40 bg-[#263858] text-[11px] font-medium text-[#F4F6FA]"
                    >
                      {program.statusLabel}
                    </Badge>
                  </div>

                  <h3 className="mt-4 font-heading text-xl font-semibold text-[#F4F6FA]">
                    {program.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B8BEC9]">
                    {program.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-[#B8BEC9] flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Jadwal diatur via Admin CMS
                  </span>
                  <Link
                    href={program.href}
                    className="inline-flex items-center gap-1 font-medium text-[#F4F6FA] transition-colors group-hover:text-[#AAB8D5]"
                  >
                    Detail program
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
