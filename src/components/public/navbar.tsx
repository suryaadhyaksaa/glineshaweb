"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GLINESHA_LOGO_PATH } from "@/lib/brand-assets";

const PRIMARY_NAV = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/about" },
  { label: "Struktur", href: "/structure" },
  { label: "Layanan", href: "/services" },
  { label: "Belajar", href: "/learning" },
  { label: "Kegiatan", href: "/activities" },
  { label: "Prestasi", href: "/achievements" },
  { label: "Galeri", href: "/gallery" },
  { label: "Kontak", href: "/contact" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b bg-[#08090D]/95 transition-shadow duration-200 ${
        isScrolled
          ? "border-[#29354B] shadow-lg shadow-black/40"
          : "border-[#29354B]/70"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={GLINESHA_LOGO_PATH}
            alt="Logo GLINESHA"
            className="h-9 w-9 shrink-0 rounded-md object-contain brightness-150 contrast-125"
          />
          <div className="leading-none">
            <span className="block font-heading text-[15px] font-bold tracking-tight text-[#F4F6FA]">
              GLINESHA
            </span>
            <span className="mt-1 block font-mono text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#AAB8D5]">
              COMMUNITY
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 font-sans lg:flex"
        >
          {PRIMARY_NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2.5 py-1.5 text-[13px] transition-colors ${
                  active
                    ? "bg-[#263858] font-semibold text-[#F4F6FA]"
                    : "font-medium text-[#B8BEC9] hover:bg-[#151D2C] hover:text-[#F4F6FA]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            size="sm"
            className="hidden h-9 rounded-lg! bg-[#3F5281] px-3.5 font-sans text-xs font-semibold text-[#F4F6FA] transition-colors hover:bg-[#536A9B] lg:inline-flex"
          >
            <Link href="/login">
              <LogIn className="mr-1.5 h-3.5 w-3.5 text-[#F4F6FA]" />
              Portal Anggota
            </Link>
          </Button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isMobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#29354B] bg-[#151D2C] text-[#AAB8D5] transition-colors hover:border-[#536A9B] hover:text-[#F4F6FA] lg:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="border-t border-[#29354B] bg-[#111827] px-4 pb-4 pt-3 shadow-xl shadow-black/50 lg:hidden">
          <nav
            aria-label="Navigasi mobile"
            className="grid grid-cols-2 gap-1.5 font-sans"
          >
            {PRIMARY_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#263858] font-semibold text-[#F4F6FA]"
                      : "bg-[#151D2C] text-[#B8BEC9] hover:bg-[#263858] hover:text-[#F4F6FA]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/history"
              className={`rounded-lg px-3 py-2.5 text-xs font-medium transition-colors ${
                pathname === "/history"
                  ? "bg-[#263858] font-semibold text-[#F4F6FA]"
                  : "bg-[#151D2C] text-[#B8BEC9] hover:bg-[#263858] hover:text-[#F4F6FA]"
              }`}
            >
              Sejarah
            </Link>
          </nav>

          <div className="mt-3 border-t border-[#29354B] pt-3">
            <Button
              asChild
              className="h-10 w-full rounded-lg! bg-[#3F5281] font-sans text-xs font-semibold text-[#F4F6FA] hover:bg-[#536A9B]"
            >
              <Link href="/login">
                <LogIn className="mr-1.5 h-3.5 w-3.5 text-[#F4F6FA]" />
                Masuk Portal Anggota
              </Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}