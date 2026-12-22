import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AnimatedCounter,
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/motion-primitives";
import { COMMUNITY_STATS_PLACEHOLDERS } from "@/lib/config/site";

export function StatsSection() {
  return (
    <section className="bg-[#263858] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 sm:flex-row sm:items-end">
          <ScrollReveal className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#AAB8D5]">
              Ringkasan Komunitas
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Terukur, Terdokumentasi, dan Terintegrasi.
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <Button
              asChild
              className="rounded-full bg-[#3F5281] px-6 text-[#F4F6FA] hover:bg-[#263858]"
            >
              <Link
                href="/meetings"
                className="inline-flex items-center gap-1.5 font-medium"
              >
                Lihat Jadwal Rapat Publik
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </ScrollReveal>
        </div>

        <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {COMMUNITY_STATS_PLACEHOLDERS.map((stat) => (
            <StaggerItem key={stat.id}>
              <div className="h-full rounded-2xl border border-white/10 bg-[#151D2C]/[0.03] p-6 transition-colors hover:border-[#3F5281]/50">
                <div className="font-heading text-4xl font-bold text-white sm:text-5xl">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <p className="mt-3 font-heading text-sm font-semibold text-[#E6ECF8]">
                  {stat.label}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/65">
                  {stat.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
