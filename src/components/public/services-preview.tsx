import Link from "next/link";
import { ArrowRight, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/motion-primitives";
import { SERVICE_PREVIEW_PLACEHOLDERS } from "@/lib/config/site";

export function ServicesPreview() {
  return (
    <section className="border-t border-border bg-[#08090D] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <ScrollReveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#AAB8D5]">
              Bidang Jasa
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#F4F6FA] sm:text-4xl">
              Katalog Layanan Komunitas
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B8BEC9] sm:text-base">
              Daftar layanan resmi Glinesha dikelola secara dinamis melalui
              Admin Dashboard dan dilengkapi formulir permintaan layanan.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-border bg-[#151D2C] text-[#F4F6FA] hover:bg-[#151D2C]/80"
            >
              <Link href="/services" className="inline-flex items-center gap-2">
                Lihat Semua Layanan
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </ScrollReveal>
        </div>

        <StaggerContainer className="mt-12 grid gap-6 md:grid-cols-3">
          {SERVICE_PREVIEW_PLACEHOLDERS.map((item) => (
            <StaggerItem key={item.id}>
              <article className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-[#151D2C] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#3F5281]/70 hover:shadow-[0_12px_30px_rgba(11,14,20,0.05)]">
                <div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#08090D] text-[#F4F6FA] transition-colors group-hover:bg-[#263858]">
                      <Briefcase className="h-4 w-4" />
                    </span>
                    <Badge
                      variant="secondary"
                      className="rounded-full bg-[#08090D] text-[11px] font-medium text-[#B8BEC9]"
                    >
                      {item.statusLabel}
                    </Badge>
                  </div>

                  <p className="mt-5 text-xs font-medium text-[#AAB8D5]">
                    {item.category}
                  </p>
                  <h3 className="mt-1.5 font-heading text-lg font-semibold text-[#F4F6FA]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B8BEC9]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-border pt-4">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F4F6FA] transition-colors group-hover:text-[#AAB8D5]"
                  >
                    Buka halaman layanan
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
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
