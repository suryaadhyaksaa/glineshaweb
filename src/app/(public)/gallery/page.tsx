import { Suspense } from "react";
import { Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PublicPageSkeleton } from "@/components/public/public-skeleton";
import { getPublicGallery } from "@/services/public-content.service";

export const metadata = {
  title: "Galeri Dokumentasi",
};

async function GalleryContent() {
  const items = await getPublicGallery();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Badge className="rounded-md bg-[#263858] text-[#F4F6FA]">
          <Camera className="mr-1.5 h-3.5 w-3.5" />
          Dokumentasi Visual
        </Badge>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#F4F6FA]">
          Galeri GLINESHA
        </h1>
        <p className="max-w-2xl text-sm text-[#B8BEC9]">
          Potret momen kolaborasi, workshop, rapat kreatif, dan kegiatan
          komunitas.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center text-sm text-[#B8BEC9]">
          Belum ada foto galeri yang diterbitkan.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <figure
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C]"
            >
              {item.image_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img loading="lazy" decoding="async"
                  src={item.image_url}
                  alt={item.title}
                  className="h-56 w-full object-cover"
                />
              ) : (
                <div className="flex h-56 items-center justify-center bg-[#08090D] text-xs text-[#B8BEC9]">
                  Pratinjau gambar tidak tersedia
                </div>
              )}

              <figcaption className="p-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  {item.category && (
                    <Badge className="rounded-md bg-[#263858] text-[10px] text-[#F4F6FA]">
                      {item.category}
                    </Badge>
                  )}
                  {item.taken_at && (
                    <span className="font-mono text-[11px] text-[#B8BEC9]">
                      {item.taken_at}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-heading text-base font-bold text-[#F4F6FA]">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="mt-1 text-xs leading-relaxed text-[#B8BEC9]">
                    {item.caption}
                  </p>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<PublicPageSkeleton />}>
      <GalleryContent />
    </Suspense>
  );
}