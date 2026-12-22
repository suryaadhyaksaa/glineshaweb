"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarClock,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandBackground } from "@/components/animations/brand-background";
import {
  RotatingTextSwap,
  ScrollingTextMarquee,
} from "@/components/animations/motion-text";
import { SITE_CONFIG } from "@/lib/config/site";

const HERO_SWAPPING_PHRASES = [
  "Jasa & Pembelajaran.",
  "Kolaborasi & Riset.",
  "Kreativitas Digital.",
  "Tata Kelola Modern.",
];

const HERO_MARQUEE_ITEMS = [
  "Komunitas Jasa",
  "Program Pembelajaran",
  "Rotasi Rapat Otomatis",
  "9 Anggota Aktif",
  "Notulensi Terstruktur",
  "Portofolio & Layanan",
  "Tata Kelola Transparan",
];

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden pt-28 pb-10 sm:pt-36 sm:pb-14 lg:pt-40 lg:pb-16">
      <BrandBackground variant="hero" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Kolom Kiri: Judul Utama dengan Swapping Motion */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2.5 rounded-lg border border-[#3F5281]/20 bg-[#151D2C] px-3.5 py-1.5 text-xs font-medium text-[#F4F6FA] shadow-[0_2px_10px_rgba(11,14,20,0.03)] backdrop-blur-xs"
            >
              <span className="h-2 w-2 shrink-0 bg-[#3F5281]" />
              <span>{SITE_CONFIG.tagline}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-6 font-heading text-4xl font-bold tracking-[-0.03em] text-[#F4F6FA] sm:text-5xl lg:text-[56px] lg:leading-[1.08]"
            >
              <span className="block">
                {SITE_CONFIG.brandName}
                <span className="text-[#AAB8D5]">.</span>
              </span>
              <span className="mt-1 block">Komunitas</span>
              <RotatingTextSwap
                phrases={HERO_SWAPPING_PHRASES}
                intervalMs={3200}
                className="mt-0.5 block"
              />
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#B8BEC9] sm:text-[17px]"
            >
              {SITE_CONFIG.shortDescription}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Button
                asChild
                size="lg"
                className="h-11 rounded-lg bg-[#263858] px-6 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#3F5281]"
              >
                <Link
                  href="#about-glinesha"
                  className="inline-flex items-center gap-2"
                >
                  Explore Glinesha
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 rounded-lg border-[#29354B] bg-[#151D2C] px-6 text-sm font-medium text-[#F4F6FA] transition-colors hover:border-[#3F5281]/50 hover:bg-[#263858]"
              >
                <Link href="/services">Discover Our Services</Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.42 }}
              className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[#29354B] pt-5 text-xs font-medium text-[#B8BEC9]"
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#AAB8D5]" />
                Identitas & Publikasi Komunitas
              </span>
              <span className="inline-flex items-center gap-2">
                <CalendarClock className="h-3.5 w-3.5 text-[#AAB8D5]" />
                Rotasi Rapat Otomatis 9 Anggota
              </span>
            </motion.div>
          </div>

          {/* Kolom Kanan: Panel Identitas Arsitektural */}
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            className="lg:col-span-5"
          >
            <div className="overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C] shadow-[0_24px_56px_rgba(11,14,20,0.08)]">
              <div className="relative overflow-hidden bg-[#263858] px-6 py-5 text-white">
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 text-[#AAB8D5]/25"
                  viewBox="0 0 120 120"
                  fill="none"
                >
                  <path
                    d="M20 0 V90 H100 V30 H60"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M40 0 V70 H80"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>

                <div className="relative flex items-center gap-4">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#151D2C] p-1 shadow-sm">
                    <Image
                      src="/images/logo-glinesha.jpg"
                      alt={`Logo Resmi ${SITE_CONFIG.brandName}`}
                      fill
                      sizes="56px"
                      className="object-contain"
                      priority
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A8B6DB]">
                        Identitas Resmi
                      </p>
                      <span className="rounded-md border border-[#3F5281]/40 bg-[#3F5281]/20 px-2 py-0.5 text-[10px] font-medium text-[#E6ECF8]">
                        9 Anggota
                      </span>
                    </div>
                    <p className="mt-0.5 font-heading text-lg font-bold tracking-[0.12em] text-white">
                      {SITE_CONFIG.brandName}
                    </p>
                    <p className="truncate text-xs text-[#A8B0BE]">
                      Platform Jasa & Pembelajaran
                    </p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[#29354B]">
                <div className="flex items-start gap-3.5 px-6 py-4 transition-colors hover:bg-[#08090D]">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#29354B] bg-[#08090D] text-[#AAB8D5]">
                    <Briefcase className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading text-sm font-semibold text-[#F4F6FA]">
                      Publikasi Jasa & Portofolio
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#B8BEC9]">
                      Katalog layanan dinamis, status ketersediaan, serta form
                      permintaan terkelola.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 px-6 py-4 transition-colors hover:bg-[#08090D]">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#29354B] bg-[#08090D] text-[#AAB8D5]">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading text-sm font-semibold text-[#F4F6FA]">
                      Program Pembelajaran Komunitas
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#B8BEC9]">
                      Kelas, workshop, materi terstruktur, dan jadwal belajar
                      internal maupun publik.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 bg-[#263858] px-6 py-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3F5281] text-white">
                    <RefreshCw className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading text-sm font-semibold text-[#F4F6FA]">
                      Automatic Meeting Rotation
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#B8BEC9]">
                      Pengacakan giliran PJR & Notulensi yang adil, independen,
                      dan tercatat otomatis di database.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Pita Teks Bergulir (Scrolling Text Marquee) */}
      <motion.div
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="relative mt-14 sm:mt-16"
      >
        <ScrollingTextMarquee items={HERO_MARQUEE_ITEMS} />
      </motion.div>
    </section>
  );
}