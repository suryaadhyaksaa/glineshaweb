import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import { getPublicServices } from "@/services/public-content.service";

export const metadata = {
  title: "Layanan GLINESHA",
};

async function ServicesContent() {
  const services = await getPublicServices();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Badge className="rounded-md bg-[#263858] text-[#F4F6FA]">
          <Briefcase className="mr-1.5 h-3.5 w-3.5" />
          Katalog Layanan
        </Badge>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#F4F6FA]">
          Layanan Digital & Kolaborasi
        </h1>
        <p className="max-w-2xl text-sm text-[#B8BEC9]">
          Dukungan pengembangan produk digital, desain antarmuka, dan pendampingan
          teknologi dari tim multidisiplin GLINESHA.
        </p>
      </div>

      {services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center text-sm text-[#B8BEC9]">
          Belum ada layanan yang diterbitkan saat ini.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((srv) => (
            <article
              key={srv.id}
              className="flex flex-col justify-between rounded-2xl border border-[#29354B] bg-[#151D2C] p-6"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {srv.category && (
                    <Badge className="rounded-md bg-[#263858] text-[11px] text-[#F4F6FA]">
                      {srv.category}
                    </Badge>
                  )}
                  {srv.is_featured && (
                    <Badge className="rounded-md bg-[#263858] text-[11px] text-white">
                      Unggulan
                    </Badge>
                  )}
                </div>

                <h2 className="mt-3 font-heading text-lg font-bold text-[#F4F6FA]">
                  {srv.title}
                </h2>

                {srv.short_description && (
                  <p className="mt-2 text-sm font-medium text-[#AAB8D5]">
                    {srv.short_description}
                  </p>
                )}

                {srv.description && (
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#B8BEC9]">
                    {srv.description}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#29354B] pt-4 flex-wrap gap-2">
                <span className="text-xs font-semibold text-[#F4F6FA]">
                  {srv.price_label ?? "Hubungi untuk estimasi"}
                </span>
                <Button
                  asChild
                  size="sm"
                  variant="ghost"
                  className="h-8 px-2 text-xs text-[#AAB8D5]"
                >
                  <Link href="/contact">
                    Konsultasi <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <ServicesContent />
    </Suspense>
  );
}