"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Globe,
  Mail,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";

function Github({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function Linkedin({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function Instagram({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export interface StructureMemberItem {
  id: string;
  orderNumber: string;
  fullName: string;
  position: string;
  division: string;
  category: "Pimpinan Inti" | "Koordinator & Bidang";
  avatarUrl: string | null;
  bio: string;
  skills: string[];
  email: string | null;
  joinedInfo: string | null;
  instagramUrl: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  portfolioUrl: string | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function MemberPortrait({
  src,
  name,
  orderNumber,
  size = "card",
}: {
  src: string | null;
  name: string;
  orderNumber: string;
  size?: "card" | "modal";
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const hasValidPhoto = Boolean(src && src.trim().length > 0 && !imgError);
  const initials = getInitials(name);

  if (hasValidPhoto && src) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={src}
        alt={`Foto profil ${name}`}
        loading="lazy"
        decoding="async"
        onError={() => setImgError(true)}
        className={`h-full w-full object-cover object-top transition-transform duration-500 ease-out ${
          size === "card" ? "group-hover:scale-105" : ""
        }`}
      />
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#111827]"
      style={{
        backgroundImage:
          "radial-gradient(220px circle at 50% 35%, rgba(63, 82, 129, 0.28), transparent 72%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(170,184,213,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(170,184,213,0.06) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div
        className={`relative flex items-center justify-center rounded-2xl border border-[#3F5281]/70 bg-[#263858] shadow-lg shadow-black/30 transition-transform duration-300 ${
          size === "modal"
            ? "h-24 w-24 text-2xl"
            : "h-20 w-20 text-xl group-hover:scale-105"
        }`}
      >
        <span className="font-heading font-bold tracking-tight text-[#F4F6FA]">
          {initials}
        </span>
      </div>

      <span className="relative mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#989898]">
        GLINESHA // {orderNumber}
      </span>
    </div>
  );
}

function MemberCard({
  member,
  index,
  onSelect,
}: {
  member: StructureMemberItem;
  index: number;
  onSelect: () => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visibleSkills = member.skills.slice(0, 3);
  const extraSkills = Math.max(0, member.skills.length - visibleSkills.length);

  return (
    <article
      ref={cardRef}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Lihat biodata lengkap ${member.fullName}`}
      style={{
        animationDelay: inView ? `${(index % 6) * 65}ms` : undefined,
      }}
      className={`group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C] transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:border-[#536A9B] hover:shadow-[0_14px_34px_rgba(63,82,129,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#536A9B] ${
        inView ? "animate-structure-card" : "opacity-0"
      }`}
    >
      {/* Garis aksen Steel Blue muncul saat hover */}
      <div className="absolute inset-x-0 top-0 z-20 h-[3px] origin-left scale-x-0 bg-[#3F5281] transition-transform duration-300 ease-out group-hover:scale-x-100" />

      {/* Area Foto Portrait */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#29354B] bg-[#111827]">
        <MemberPortrait
          src={member.avatarUrl}
          name={member.fullName}
          orderNumber={member.orderNumber}
          size="card"
        />

        {/* Gradient bawah halus agar menyatu ke badan kartu */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#151D2C] via-[#151D2C]/55 to-transparent"
        />

        {/* Nomor urut & badge jabatan */}
        <div className="absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
          <span className="rounded-md border border-[#29354B] bg-[#08090D]/85 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#AAB8D5]">
            {member.orderNumber}
          </span>
          <span className="max-w-[78%] truncate rounded-md border border-[#3F5281]/70 bg-[#263858]/95 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-[#F4F6FA]">
            {member.position}
          </span>
        </div>
      </div>

      {/* Area Biodata */}
      <div className="flex flex-1 flex-col p-5">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#989898]">
            {member.division}
          </p>
          <h2 className="mt-1 font-heading text-lg font-bold tracking-tight text-[#F4F6FA] transition-colors group-hover:text-[#AAB8D5]">
            {member.fullName}
          </h2>
        </div>

        <p className="mt-2.5 line-clamp-3 min-h-[3.75rem] font-sans text-xs leading-relaxed text-[#B8BEC9] sm:text-[13px]">
          {member.bio}
        </p>

        {/* Keahlian */}
        <div className="mt-4 border-t border-[#29354B] pt-3.5">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#989898]">
            Keahlian
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {visibleSkills.length > 0 ? (
              <>
                {visibleSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-[#29354B] bg-[#111827] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[#AAB8D5] transition-colors group-hover:border-[#3F5281]"
                  >
                    {skill}
                  </span>
                ))}
                {extraSkills > 0 && (
                  <span className="rounded-md border border-[#29354B] bg-[#263858] px-2 py-1 font-mono text-[10.5px] font-medium text-[#F4F6FA]">
                    +{extraSkills}
                  </span>
                )}
              </>
            ) : (
              <span className="rounded-md border border-[#29354B] bg-[#111827] px-2.5 py-1 font-mono text-[10.5px] text-[#989898]">
                Kolaborasi Tim
              </span>
            )}
          </div>
        </div>

        {/* Footer Aksi */}
        <div className="mt-auto flex items-center justify-between pt-4 text-xs flex-wrap gap-2">
          <span className="font-mono text-[10.5px] text-[#989898]">
            {member.joinedInfo ?? member.category}
          </span>
          <span className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#AAB8D5] transition-colors group-hover:text-[#F4F6FA]">
            Biodata
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function StructureShowcase({
  members,
}: {
  members: StructureMemberItem[];
}) {
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const coreCount = useMemo(
    () => members.filter((m) => m.category === "Pimpinan Inti").length,
    [members]
  );
  const coordCount = members.length - coreCount;

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      const matchCat =
        activeCategory === "Semua" || m.category === activeCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.position.toLowerCase().includes(q) ||
        m.division.toLowerCase().includes(q) ||
        m.bio.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [members, activeCategory, query]);

  const activeMember =
    selectedIndex !== null ? filteredMembers[selectedIndex] ?? null : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedIndex(null);
      } else if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null || filteredMembers.length === 0
            ? null
            : (prev + 1) % filteredMembers.length
        );
      } else if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null || filteredMembers.length === 0
            ? null
            : (prev - 1 + filteredMembers.length) % filteredMembers.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex, filteredMembers.length]);

  const filterTabs = [
    { label: "Semua", count: members.length },
    { label: "Pimpinan Inti", count: coreCount },
    { label: "Koordinator & Bidang", count: coordCount },
  ];

  return (
    <div className="min-h-screen bg-[#08090D] font-sans text-[#F4F6FA]">
      {/* HEADER SECTION */}
      <section
        className="relative overflow-hidden border-b border-[#29354B] bg-[#08090D]"
        style={{
          backgroundImage:
            "radial-gradient(500px circle at 12% 15%, rgba(63, 82, 129, 0.25), transparent 65%)",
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

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#29354B] bg-[#151D2C] px-3.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#AAB8D5]">
                <Users className="h-3.5 w-3.5 text-[#AAB8D5]" />
                Struktur Komunitas
              </span>

              <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#F4F6FA] sm:text-4xl">
                Struktur Organisasi GLINESHA
              </h1>

              <p className="mt-3 font-sans text-sm leading-relaxed text-[#B8BEC9] sm:text-base">
                {members.length} anggota inti yang menggerakkan kolaborasi
                proyek digital, layanan kreatif, riset, dan pembelajaran
                berkelanjutan di GLINESHA. Klik profil untuk membaca biodata
                lengkap.
              </p>
            </div>

            {/* Ringkasan Statistik IBM Plex Mono */}
            <div className="grid grid-cols-3 gap-2 sm:w-auto sm:gap-2.5">
              <div className="min-w-0 rounded-xl border border-[#29354B] bg-[#151D2C] px-3 py-2.5 sm:px-4 sm:py-3">
                <p className="font-mono text-xl font-bold tabular-nums text-[#F4F6FA]">
                  {String(members.length).padStart(2, "0")}
                </p>
                <p className="mt-0.5 font-sans text-[11px] text-[#989898]">
                  Total Tim
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-[#29354B] bg-[#151D2C] px-3 py-2.5 sm:px-4 sm:py-3">
                <p className="font-mono text-xl font-bold tabular-nums text-[#F4F6FA]">
                  {String(coreCount).padStart(2, "0")}
                </p>
                <p className="mt-0.5 font-sans text-[11px] text-[#989898]">
                  Pimpinan Inti
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-[#29354B] bg-[#151D2C] px-3 py-2.5 sm:px-4 sm:py-3">
                <p className="font-mono text-xl font-bold tabular-nums text-[#F4F6FA]">
                  {String(coordCount).padStart(2, "0")}
                </p>
                <p className="mt-0.5 font-sans text-[11px] text-[#989898]">
                  Koordinator
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FILTER & SEARCH BAR */}
      <section className="border-b border-[#29354B] bg-[#111827]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            {filterTabs.map((tab) => {
              const isActive = activeCategory === tab.label;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => {
                    setActiveCategory(tab.label);
                    setSelectedIndex(null);
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-sans text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-[#536A9B] bg-[#3F5281] text-[#F4F6FA]"
                      : "border-[#29354B] bg-[#151D2C] text-[#B8BEC9] hover:border-[#536A9B] hover:text-[#F4F6FA]"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                      isActive
                        ? "bg-[#263858] text-[#F4F6FA]"
                        : "bg-[#111827] text-[#989898]"
                    }`}
                  >
                    {String(tab.count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#989898]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(null);
              }}
              placeholder="Cari nama, jabatan, atau keahlian..."
              className="h-9 w-full rounded-lg border border-[#29354B] bg-[#151D2C] pl-9 pr-3 font-sans text-xs text-[#F4F6FA] placeholder:text-[#989898] focus:border-[#536A9B] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* GRID ANGGOTA */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {filteredMembers.length === 0 ? (
          <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] px-6 py-12 text-center">
            <p className="font-heading text-base font-semibold text-[#F4F6FA]">
              Anggota tidak ditemukan
            </p>
            <p className="mt-1.5 font-sans text-xs text-[#B8BEC9]">
              Coba ubah kata kunci pencarian atau pilih kategori Semua.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("Semua");
              }}
              className="mt-4 rounded-lg bg-[#3F5281] px-4 py-2 font-sans text-xs font-semibold text-[#F4F6FA] hover:bg-[#536A9B]"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div
            key={`${activeCategory}-${query}`}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
          >
            {filteredMembers.map((member, idx) => (
              <MemberCard
                key={member.id}
                member={member}
                index={idx}
                onSelect={() => setSelectedIndex(idx)}
              />
            ))}
          </div>
        )}
      </section>

      {/* MODAL BIODATA LENGKAP */}
      {activeMember && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-title"
          onClick={() => setSelectedIndex(null)}
          className="animate-structure-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#08090D]/80 p-4 backdrop-blur-sm"
        >
          <div
            key={activeMember.id}
            onClick={(e) => e.stopPropagation()}
            className="animate-structure-modal glinesha-glow relative max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#29354B] bg-[#151D2C]"
          >
            <div className="h-[3px] w-full bg-[#3F5281]" />

            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Tutup biodata"
              className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#29354B] bg-[#08090D]/85 text-[#AAB8D5] transition-colors hover:border-[#536A9B] hover:text-[#F4F6FA]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid md:grid-cols-12">
              {/* Kolom Foto Besar */}
              <div className="relative aspect-[4/3] border-b border-[#29354B] bg-[#111827] md:col-span-5 md:aspect-auto md:min-h-[380px] md:border-b-0 md:border-r">
                <MemberPortrait
                  src={activeMember.avatarUrl}
                  name={activeMember.fullName}
                  orderNumber={activeMember.orderNumber}
                  size="modal"
                />
                <div className="absolute left-3.5 top-3.5 rounded-md border border-[#29354B] bg-[#08090D]/85 px-2.5 py-1 font-mono text-[10.5px] font-medium tabular-nums text-[#AAB8D5]">
                  {activeMember.orderNumber} /{" "}
                  {String(members.length).padStart(2, "0")}
                </div>
              </div>

              {/* Kolom Detail Biodata */}
              <div className="flex flex-col justify-between p-4 sm:p-6 md:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2 pr-10">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#3F5281] bg-[#263858] px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-wide text-[#F4F6FA]">
                      <Briefcase className="h-3 w-3 text-[#AAB8D5]" />
                      {activeMember.position}
                    </span>
                    <span className="rounded-md border border-[#29354B] bg-[#111827] px-2.5 py-1 font-mono text-[10.5px] text-[#989898]">
                      {activeMember.category}
                    </span>
                  </div>

                  <h2
                    id="member-modal-title"
                    className="mt-3.5 font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]"
                  >
                    {activeMember.fullName}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-[#AAB8D5]">
                    {activeMember.division}
                  </p>

                  {/* Biodata Lengkap */}
                  <div className="mt-4 rounded-xl border border-[#29354B] bg-[#111827] p-4">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#989898]">
                      Biodata &amp; Peran
                    </p>
                    <p className="mt-2 font-sans text-sm leading-relaxed text-[#B8BEC9]">
                      {activeMember.bio}
                    </p>
                  </div>

                  {/* Metadata Tambahan */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-[#29354B] bg-[#111827] px-3.5 py-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#989898]">
                        Status
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#F4F6FA]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#AAB8D5]" />
                        Pengurus Aktif
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#29354B] bg-[#111827] px-3.5 py-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#989898]">
                        {activeMember.joinedInfo ? "Keanggotaan" : "Kode Tim"}
                      </p>
                      <p className="mt-0.5 font-mono text-xs font-medium text-[#F4F6FA]">
                        {activeMember.joinedInfo ??
                          `GLINESHA-${activeMember.orderNumber}`}
                      </p>
                    </div>
                  </div>

                  {/* Daftar Semua Keahlian */}
                  {activeMember.skills.length > 0 && (
                    <div className="mt-4">
                      <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#989898]">
                        <Sparkles className="h-3 w-3 text-[#AAB8D5]" />
                        Keahlian Utama
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {activeMember.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-[#29354B] bg-[#263858]/70 px-2.5 py-1 font-mono text-[11px] font-medium text-[#F4F6FA]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tautan Kontak & Sosial (jika tersedia di profil) */}
                  {(activeMember.email ||
                    activeMember.linkedinUrl ||
                    activeMember.githubUrl ||
                    activeMember.instagramUrl ||
                    activeMember.portfolioUrl) && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {activeMember.email && (
                        <a
                          href={`mailto:${activeMember.email}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#29354B] bg-[#111827] px-3 py-1.5 font-sans text-xs font-medium text-[#AAB8D5] transition-colors hover:border-[#536A9B] hover:text-[#F4F6FA]"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Email
                        </a>
                      )}
                      {activeMember.linkedinUrl && (
                        <a
                          href={activeMember.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#29354B] bg-[#111827] px-3 py-1.5 font-sans text-xs font-medium text-[#AAB8D5] transition-colors hover:border-[#536A9B] hover:text-[#F4F6FA]"
                        >
                          <Linkedin className="h-3.5 w-3.5" />
                          LinkedIn
                        </a>
                      )}
                      {activeMember.githubUrl && (
                        <a
                          href={activeMember.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#29354B] bg-[#111827] px-3 py-1.5 font-sans text-xs font-medium text-[#AAB8D5] transition-colors hover:border-[#536A9B] hover:text-[#F4F6FA]"
                        >
                          <Github className="h-3.5 w-3.5" />
                          GitHub
                        </a>
                      )}
                      {activeMember.instagramUrl && (
                        <a
                          href={activeMember.instagramUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#29354B] bg-[#111827] px-3 py-1.5 font-sans text-xs font-medium text-[#AAB8D5] transition-colors hover:border-[#536A9B] hover:text-[#F4F6FA]"
                        >
                          <Instagram className="h-3.5 w-3.5" />
                          Instagram
                        </a>
                      )}
                      {activeMember.portfolioUrl && (
                        <a
                          href={activeMember.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#29354B] bg-[#111827] px-3 py-1.5 font-sans text-xs font-medium text-[#AAB8D5] transition-colors hover:border-[#536A9B] hover:text-[#F4F6FA]"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          Portofolio
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Navigasi Antar Anggota */}
                {filteredMembers.length > 1 && (
                  <div className="mt-6 flex items-center justify-between border-t border-[#29354B] pt-4 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex(
                          (selectedIndex - 1 + filteredMembers.length) %
                            filteredMembers.length
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#29354B] bg-[#111827] px-3 py-2 font-sans text-xs font-semibold text-[#B8BEC9] transition-colors hover:border-[#536A9B] hover:text-[#F4F6FA]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Sebelumnya
                    </button>

                    <span className="font-mono text-[11px] tabular-nums text-[#989898]">
                      {selectedIndex + 1} / {filteredMembers.length}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex(
                          (selectedIndex + 1) % filteredMembers.length
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#3F5281] px-3 py-2 font-sans text-xs font-semibold text-[#F4F6FA] transition-colors hover:bg-[#536A9B]"
                    >
                      Berikutnya
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}