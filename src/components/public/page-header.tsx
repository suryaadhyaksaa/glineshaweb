import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  FloatingGeometricBackground,
  ScrollReveal,
} from "@/components/animations/motion-primitives";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbCurrent: string;
  parentBreadcrumb?: { label: string; href: string };
}

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbCurrent,
  parentBreadcrumb,
}: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-[#08090D] pt-32 pb-16 sm:pt-36 sm:pb-20">
      <FloatingGeometricBackground />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#B8BEC9]"
          >
            <Link href="/" className="transition-colors hover:text-[#F4F6FA]">
              Beranda
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            {parentBreadcrumb && (
              <>
                <Link
                  href={parentBreadcrumb.href}
                  className="transition-colors hover:text-[#F4F6FA]"
                >
                  {parentBreadcrumb.label}
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
              </>
            )}
            <span className="font-medium text-[#F4F6FA]">
              {breadcrumbCurrent}
            </span>
          </nav>

          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#AAB8D5]">
            {eyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl font-heading text-3xl font-bold tracking-tight text-[#F4F6FA] sm:text-5xl sm:leading-[1.12]">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#B8BEC9] sm:text-base">
            {description}
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
