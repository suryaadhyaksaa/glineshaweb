import Link from "next/link";
import { ArrowUpRight, Compass, Layers, Users } from "lucide-react";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/motion-primitives";
import { SITE_CONFIG } from "@/lib/config/site";

const PILLARS = [
  {
    icon: Layers,
    title: "Fokus Bidang Jasa",
    description:
      "Menyediakan ruang publikasi layanan profesional komunitas yang jenis dan cakupannya dikelola langsung oleh pengurus.",
  },
  {
    icon: Compass,
    title: "Fokus Pembelajaran",
    description:
      "Mengembangkan kapasitas anggota dan peserta melalui kelas, diskusi terarah, workshop, dan dokumentasi pembelajaran.",
  },
  {
    icon: Users,
    title: "Tata Kelola Transparan",
    description:
      "Didukung sistem jadwal rapat, rotasi tanggung jawab, absensi, dan tindak lanjut tugas internal yang terukur.",
  },
];

export function AboutSection() {
  return (
    <section
      id="about-glinesha"
      className="border-t border-border bg-[#151D2C] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <ScrollReveal className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#AAB8D5]">
              Tentang Glinesha
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#F4F6FA] sm:text-4xl">
              {SITE_CONFIG.aboutHeadline}
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-[#B8BEC9] sm:text-base">
              {SITE_CONFIG.aboutSummary}
            </p>
            <Link
              href="/about"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#F4F6FA] underline decoration-[#4B629D] decoration-2 underline-offset-4 transition-opacity hover:opacity-75"
            >
              Pelajari profil lengkap komunitas
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </ScrollReveal>
        </div>

        <StaggerContainer className="mt-14 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <StaggerItem key={pillar.title}>
                <div className="h-full rounded-2xl border border-border bg-[#08090D] p-6 transition-all duration-300 hover:border-[#3F5281]/60 hover:bg-[#151D2C] hover:shadow-sm">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-[#151D2C] text-[#F4F6FA]">
                    <Icon className="h-5 w-5 text-[#AAB8D5]" />
                  </div>
                  <h3 className="mt-5 font-heading text-lg font-semibold text-[#F4F6FA]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B8BEC9]">
                    {pillar.description}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
