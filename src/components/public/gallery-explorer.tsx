"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ImageIcon, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { GalleryMediaItem } from "@/types/public";

export function GalleryExplorer({ items }: { items: GalleryMediaItem[] }) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [selectedYear, setSelectedYear] = useState<string>("Semua");
  const [selectedType, setSelectedType] = useState<"all" | "photo" | "video">(
    "all",
  );
  const [lightboxItem, setLightboxItem] = useState<GalleryMediaItem | null>(
    null,
  );

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((i) => i.category)))],
    [items],
  );

  const years = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((i) => i.year)))],
    [items],
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchCategory =
        selectedCategory === "Semua" || item.category === selectedCategory;
      const matchYear = selectedYear === "Semua" || item.year === selectedYear;
      const matchType =
        selectedType === "all" || item.mediaType === selectedType;
      return matchCategory && matchYear && matchType;
    });
  }, [items, selectedCategory, selectedYear, selectedType]);

  return (
    <div className="space-y-8">
      {/* Filter Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-[#151D2C] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-[#263858] text-white"
                  : "bg-[#08090D] text-[#B8BEC9] hover:text-[#F4F6FA]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter tahun"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="h-9 rounded-full border border-border bg-[#08090D] px-3 text-xs font-medium text-[#F4F6FA] focus:outline-none focus:ring-2 focus:ring-[#4B629D]"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                Tahun: {year}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter jenis media"
            value={selectedType}
            onChange={(e) =>
              setSelectedType(e.target.value as "all" | "photo" | "video")
            }
            className="h-9 rounded-full border border-border bg-[#08090D] px-3 text-xs font-medium text-[#F4F6FA] focus:outline-none focus:ring-2 focus:ring-[#4B629D]"
          >
            <option value="all">Semua Media</option>
            <option value="photo">Foto</option>
            <option value="video">Video</option>
          </select>
        </div>
      </div>

      {/* Gallery Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-[#151D2C] p-12 text-center text-sm text-[#B8BEC9]">
          Tidak ada dokumentasi yang sesuai dengan filter yang dipilih.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              className="group overflow-hidden rounded-3xl border border-border bg-[#151D2C] text-left transition-all hover:border-[#3F5281]/70 hover:shadow-sm"
            >
              <div className="flex aspect-[16/10] flex-col items-center justify-center bg-[#08090D] p-6 transition-colors group-hover:bg-[#263858]">
                {item.mediaType === "video" ? (
                  <PlayCircle className="h-10 w-10 text-[#AAB8D5]" />
                ) : (
                  <ImageIcon className="h-10 w-10 text-[#AAB8D5]" />
                )}
                <span className="mt-2 text-[11px] font-medium uppercase tracking-wider text-[#B8BEC9]">
                  {item.mediaType === "video" ? "Video" : "Foto"} • Klik
                  Lightbox
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Badge
                    variant="secondary"
                    className="rounded-full bg-[#08090D] text-[11px] text-[#B8BEC9]"
                  >
                    {item.category}
                  </Badge>
                  <span className="text-xs text-[#B8BEC9]">{item.year}</span>
                </div>
                <h2 className="mt-3 font-heading text-base font-bold text-[#F4F6FA]">
                  {item.title}
                </h2>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#B8BEC9]">
                  {item.caption}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <Dialog
        open={Boolean(lightboxItem)}
        onOpenChange={(open) => {
          if (!open) setLightboxItem(null);
        }}
      >
        <DialogContent className="rounded-3xl border-border bg-[#151D2C] sm:max-w-2xl">
          {lightboxItem && (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading text-lg text-[#F4F6FA]">
                  {lightboxItem.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#B8BEC9]">
                  {lightboxItem.category} • {lightboxItem.year} •{" "}
                  {lightboxItem.mediaType === "video" ? "Video" : "Foto"}
                </DialogDescription>
              </DialogHeader>
              <div className="flex aspect-video flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-[#08090D] p-6 text-center">
                {lightboxItem.mediaType === "video" ? (
                  <PlayCircle className="h-12 w-12 text-[#AAB8D5]" />
                ) : (
                  <ImageIcon className="h-12 w-12 text-[#AAB8D5]" />
                )}
                <p className="mt-3 max-w-md text-xs leading-relaxed text-[#B8BEC9]">
                  {lightboxItem.caption}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
