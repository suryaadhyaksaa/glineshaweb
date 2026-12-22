import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, FolderOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/public/page-header";
import { ServiceRequestForm } from "@/components/forms/service-request-form";
import { getPublicServiceBySlug } from "@/services/content.service";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getPublicServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return (
    <>
      <PageHeader
        eyebrow={service.category}
        title={service.name}
        description={service.shortDescription}
        parentBreadcrumb={{ label: "Layanan", href: "/services" }}
        breadcrumbCurrent={service.name}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8BEC9] hover:text-[#F4F6FA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Katalog Layanan
          </Link>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-3xl border border-border bg-[#151D2C] p-7">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="font-heading text-xl font-bold text-[#F4F6FA]">
                    Deskripsi & Manfaat
                  </h2>
                  <Badge className="rounded-full bg-[#263858] text-[#F4F6FA]">
                    {service.availabilityLabel}
                  </Badge>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#B8BEC9]">
                  {service.fullDescription}
                </p>

                <h3 className="mt-6 font-heading text-sm font-semibold text-[#F4F6FA]">
                  Manfaat / Hasil Layanan
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {service.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2.5 text-sm text-[#B8BEC9]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#AAB8D5]" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-border bg-[#151D2C] p-7">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F4F6FA]">
                  <FolderOpen className="h-4 w-4 text-[#AAB8D5]" />
                  Portofolio Terkait
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#B8BEC9]">
                  {service.portfolioSummary}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-border bg-[#151D2C] p-6 sm:p-7">
                <h2 className="font-heading text-lg font-bold text-[#F4F6FA]">
                  Ajukan Layanan Ini
                </h2>
                <p className="mt-1 text-xs text-[#B8BEC9]">
                  Lengkapi formulir berikut untuk terhubung dengan pengurus
                  layanan Glinesha.
                </p>
                <div className="mt-5">
                  <ServiceRequestForm
                    defaultServiceSlug={service.slug}
                    defaultServiceName={service.name}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
