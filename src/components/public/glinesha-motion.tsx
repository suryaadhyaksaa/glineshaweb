"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  Cpu,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { GLINESHA_LOGO_PATH } from "@/lib/brand-assets";

const HERO_SWAP_PHRASES = [
  "Kolaborasi Multidisiplin",
  "Riset & Inovasi Digital",
  "Karya Teknologi Nyata",
  "Belajar & Bertumbuh",
];

const HERO_PILLAR_SLIDES = [
  {
    code: "01",
    tag: "DNA Komunitas",
    title: "Ekosistem 9 Penggerak Inti",
    description:
      "Sinergi lintas keahlian\u2014engineering, desain visual, riset, dan manajemen proyek dalam satu ritme kerja solid.",
    metric: "09 Anggota Inti",
    icon: Users,
  },
  {
    code: "02",
    tag: "Karya & Layanan",
    title: "Solusi Digital Presisi",
    description:
      "Membangun website, aplikasi modern, dan sistem visual yang rapi, terukur, serta siap tumbuh bersama mitra.",
    metric: "End-to-End Delivery",
    icon: Cpu,
  },
  {
    code: "03",
    tag: "Tumbuh Bersama",
    title: "Study Group & Riset Terarah",
    description:
      "Sesi belajar rutin, bedah arsitektur, dan mentoring internal agar setiap anggota berkembang lewat praktik nyata.",
    metric: "Kurikulum Praktis",
    icon: Compass,
  },
  {
    code: "04",
    tag: "Tata Kelola Internal",
    title: "Rotasi PJR & Notulensi Adil",
    description:
      "Setiap rapat, tindak lanjut tugas, dan giliran kepemimpinan berjalan transparan melalui portal internal GLINESHA.",
    metric: "Transparan & Terukur",
    icon: ShieldCheck,
  },
];

const MARQUEE_ITEMS = [
  "GLINESHA",
  "KOLABORASI MULTIDISIPLIN",
  "09 ANGGOTA INTI",
  "RISET & INOVASI DIGITAL",
  "WEB & APLIKASI MODERN",
  "UI/UX & IDENTITAS VISUAL",
  "STUDY GROUP TERSTRUKTUR",
  "TATA KELOLA TRANSPARAN",
];

function useViewportActive(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    const el = ref.current;
    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          setInView(Boolean(entries[0]?.isIntersecting));
        },
        { rootMargin: "80px 0px" }
      );
      observer.observe(el);
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, [ref]);

  return inView && tabVisible;
}

export function SwappingHeadline({
  phrases = HERO_SWAP_PHRASES,
  intervalMs = 3000,
}: {
  phrases?: string[];
  intervalMs?: number;
}) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const isActive = useViewportActive(containerRef);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!isActive || paused || phrases.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isActive, paused, phrases.length, intervalMs]);

  return (
    <span
      ref={containerRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative mt-1.5 flex min-h-[1.45em] w-full max-w-full items-center overflow-hidden pb-1.5"
      aria-live="polite"
    >
      <span
        key={phrases[index]}
        style={{ color: "#AAB8D5" }}
        className="animate-glinesha-swap-in inline-block max-w-full break-words border-b-2 border-[#3F5281] pb-1 font-heading sm:whitespace-nowrap"
      >
        {phrases[index]}
      </span>
    </span>
  );
}

export function GlineshaMarquee() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const isActive = useViewportActive(wrapperRef);

  return (
    <div
      ref={wrapperRef}
      className="relative z-10 overflow-hidden border-y border-[#29354B] bg-[#111827] py-3"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#111827] to-transparent sm:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#111827] to-transparent sm:w-16" />

      <div
        className={`animate-glinesha-marquee items-center gap-6 sm:gap-8 ${
          isActive ? "" : "is-paused"
        }`}
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8"
          >
            {MARQUEE_ITEMS.map((item) => (
              <span
                key={`${dup}-${item}`}
                className="inline-flex items-center gap-2.5 font-mono text-[10px] font-medium tracking-[0.2em] text-[#B8BEC9] sm:text-[11px]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#536A9B]" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GlineshaHeroVisual({
  memberCount,
  serviceCount,
  programCount,
  achievementCount,
}: {
  memberCount: number;
  serviceCount: number;
  programCount: number;
  achievementCount: number;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isActive = useViewportActive(cardRef);
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!isActive || paused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_PILLAR_SLIDES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isActive, paused]);

  const current = HERO_PILLAR_SLIDES[activeSlide];
  const Icon = current.icon;

  const stats = [
    { value: String(memberCount).padStart(2, "0"), label: "Anggota Inti" },
    {
      value: serviceCount > 0 ? String(serviceCount).padStart(2, "0") : "03+",
      label: "Layanan Digital",
    },
    {
      value: programCount > 0 ? String(programCount).padStart(2, "0") : "04",
      label: programCount > 0 ? "Program Belajar" : "Pilar Utama",
    },
    {
      value: achievementCount > 0 ? String(achievementCount).padStart(2, "0") : "100%",
      label: achievementCount > 0 ? "Prestasi" : "Transparan",
    },
  ];

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="glinesha-glow relative overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C]"
      style={{
        backgroundImage:
          "radial-gradient(260px circle at 100% 0%, rgba(63, 82, 129, 0.25), transparent 65%)",
      }}
    >
      <div className="h-[3px] w-full bg-[#3F5281]" />

      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-[#29354B] pb-4 flex-wrap">
          <div className="flex min-w-0 items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={GLINESHA_LOGO_PATH}
              alt="Logo GLINESHA"
              className="h-9 w-9 shrink-0 rounded-md object-contain brightness-150 contrast-125"
            />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#AAB8D5]">
                GLINESHA // SIGNATURE
              </p>
              <p className="mt-0.5 truncate font-sans text-xs font-medium text-[#F4F6FA]">
                Identitas &amp; Pilar Komunitas
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#3F5281] bg-[#263858] px-2.5 py-1 font-mono text-[10px] font-medium leading-none text-[#F4F6FA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#AAB8D5]" />
            AKTIF
          </span>
        </div>

        <div className="mt-4 h-[140px] sm:h-[136px]">
          <div
            key={current.code}
            className="animate-glinesha-swap-in flex h-full flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#29354B] bg-[#263858] px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wide text-[#AAB8D5]">
                  <Icon className="h-3.5 w-3.5 text-[#AAB8D5]" />
                  {current.tag}
                </span>
                <span className="font-mono text-[11px] font-medium tabular-nums text-[#B8BEC9]">
                  {current.code} / 0{HERO_PILLAR_SLIDES.length}
                </span>
              </div>

              <h2 className="mt-3 font-heading text-base font-semibold tracking-tight text-[#F4F6FA] sm:text-lg">
                {current.title}
              </h2>

              <p className="mt-1.5 line-clamp-2 font-sans text-xs leading-relaxed text-[#B8BEC9]">
                {current.description}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#AAB8D5]">
              <Sparkles className="h-3.5 w-3.5 text-[#AAB8D5]" />
              {current.metric}
            </div>
          </div>
        </div>

        {/* Indikator Progress dengan kontras tegas */}
        <div className="mt-4 flex items-center gap-2">
          {HERO_PILLAR_SLIDES.map((slide, idx) => (
            <button
              key={slide.code}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Lihat pilar ${slide.title}`}
              className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-[#29354B]"
            >
              {idx === activeSlide ? (
                <span
                  key={`prog-${activeSlide}-${paused || !isActive ? "p" : "r"}`}
                  className={`block h-full w-full rounded-full bg-[#AAB8D5] ${
                    paused || !isActive ? "" : "animate-glinesha-progress"
                  }`}
                />
              ) : idx < activeSlide ? (
                <span className="block h-full w-full rounded-full bg-[#3F5281]" />
              ) : null}
            </button>
          ))}
        </div>

        {/* Grid Metrik 2x2 lebih lega & mudah dibaca */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#29354B] pt-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#29354B] bg-[#111827] px-3.5 py-2.5"
            >
              <p className="font-mono text-base font-semibold tabular-nums text-[#F4F6FA] sm:text-lg">
                {stat.value}
              </p>
              <p className="mt-0.5 font-sans text-[11px] font-medium text-[#B8BEC9]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#29354B] pt-3.5 text-xs flex-wrap">
          <span className="truncate font-mono text-[11px] text-[#B8BEC9]">
            Portal Internal Tersinkron
          </span>
          <Link
            href="/structure"
            className="inline-flex shrink-0 items-center gap-1 font-sans font-semibold text-[#AAB8D5] transition-colors hover:text-[#F4F6FA]"
          >
            Lihat Tim <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function RevealSection({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-[transform,opacity] duration-500 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}