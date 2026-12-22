import { Suspense } from "react";
import { ExternalLink, Globe, Mail, MapPin, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import { getPublicSettings } from "@/services/public-content.service";

export const metadata = {
  title: "Kontak Kami",
};

async function ContactContent() {
  const settings = await getPublicSettings();

  const socials = [
    { label: "Instagram", href: settings.instagram_url },
    { label: "LinkedIn", href: settings.linkedin_url },
    { label: "GitHub", href: settings.github_url },
    { label: "YouTube", href: settings.youtube_url },
  ].filter((s) => Boolean(s.href));

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Badge className="rounded-md bg-[#263858] text-[#F4F6FA]">
          Hubungi Kami
        </Badge>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#F4F6FA]">
          Kontak {settings.community_name}
        </h1>
        <p className="max-w-2xl text-sm text-[#B8BEC9]">
          Terbuka untuk kolaborasi proyek digital, undangan pembicara, kemitraan
          acara, dan pertanyaan seputar program komunitas.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <Mail className="h-5 w-5 text-[#AAB8D5]" />
          <h2 className="mt-3 font-heading text-base font-bold text-[#F4F6FA]">
            Email Resmi
          </h2>
          <a
            href={`mailto:${settings.email}`}
            className="mt-1 inline-block text-sm font-medium text-[#AAB8D5] hover:underline"
          >
            {settings.email}
          </a>
        </div>

        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <Phone className="h-5 w-5 text-[#AAB8D5]" />
          <h2 className="mt-3 font-heading text-base font-bold text-[#F4F6FA]">
            WhatsApp / Telepon
          </h2>
          <p className="mt-1 text-sm text-[#B8BEC9]">{settings.phone}</p>
        </div>

        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <MapPin className="h-5 w-5 text-[#AAB8D5]" />
          <h2 className="mt-3 font-heading text-base font-bold text-[#F4F6FA]">
            Lokasi
          </h2>
          <p className="mt-1 text-sm text-[#B8BEC9]">{settings.address}</p>
        </div>
      </div>

      {socials.length > 0 && (
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <h2 className="inline-flex items-center gap-2 font-heading text-base font-bold text-[#F4F6FA]">
            <Globe className="h-4 w-4 text-[#AAB8D5]" />
            Media Sosial Resmi
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {socials.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#29354B] bg-[#08090D] px-4 py-2 text-xs font-semibold text-[#F4F6FA] transition-colors hover:border-[#3F5281] hover:text-[#AAB8D5]"
              >
                {item.label}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <ContactContent />
    </Suspense>
  );
}