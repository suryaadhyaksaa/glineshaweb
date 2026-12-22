"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/public/brand-logo";
import { PUBLIC_NAV_ITEMS, SITE_CONFIG } from "@/lib/config/site";

const SECONDARY_LINKS = [
  { label: "Struktur Organisasi", href: "/structure" },
  { label: "Pencapaian", href: "/achievements" },
  { label: "Aktivitas", href: "/activities" },
  { label: "Galeri", href: "/gallery" },
  { label: "Portal Anggota", href: "/login" },
];

const emptySubscribe = () => () => {};
const getClientYear = () => new Date().getFullYear();
const getServerYear = () => 2026;

export function PublicFooter() {
  const currentYear = useSyncExternalStore(
    emptySubscribe,
    getClientYear,
    getServerYear
  );

  return (
    <footer className="border-t border-[#29354B] bg-[#151D2C] text-[#F4F6FA]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="group inline-flex">
              <BrandLogo size="lg" subtitle="Jasa & Pembelajaran" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#B8BEC9]">
              {SITE_CONFIG.shortDescription}
            </p>
            <div className="mt-5 space-y-1 text-xs text-[#B8BEC9]">
              <p>{SITE_CONFIG.contactEmailPlaceholder}</p>
              <p>{SITE_CONFIG.locationPlaceholder}</p>
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-[#F4F6FA]">
              Navigasi Utama
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5 text-sm text-[#B8BEC9]">
              {PUBLIC_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-[#AAB8D5]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-[#F4F6FA]">
              Dokumentasi & Portal
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8BEC9]">
              {SECONDARY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-[#AAB8D5]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#29354B] pt-6 text-xs text-[#B8BEC9] sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {SITE_CONFIG.brandName}. Seluruh hak cipta
            dilindungi.
          </p>
          <p>
            Platform Komunitas Jasa & Pembelajaran • Zona Waktu WIB
            (Asia/Jakarta)
          </p>
        </div>
      </div>
    </footer>
  );
}