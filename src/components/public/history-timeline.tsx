"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ImageIcon, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { HistoryMilestone } from "@/types/public";

export function HistoryTimeline({ items }: { items: HistoryMilestone[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 70%"],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={containerRef} className="relative mx-auto max-w-4xl py-4">
      {/* Track Line Background */}
      <div
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-4 w-0.5 bg-border md:left-1/2 md:-translate-x-1/2"
      />

      {/* Animated Progress Line */}
      <motion.div
        aria-hidden="true"
        style={{
          scaleY: prefersReducedMotion ? 1 : lineScaleY,
          transformOrigin: "top",
        }}
        className="absolute top-0 bottom-0 left-4 w-0.5 bg-[#3F5281] md:left-1/2 md:-translate-x-1/2"
      />

      <div className="space-y-12">
        {items.map((item, index) => {
          const isLeft = index % 2 === 0;

          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.55,
                delay: 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`relative pl-12 md:grid md:grid-cols-2 md:gap-10 md:pl-0 ${
                isLeft ? "" : "md:[&>*:first-child]:order-2"
              }`}
            >
              {/* Timeline Node Dot */}
              <span
                aria-hidden="true"
                className="absolute top-6 left-[9px] z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#3F5281] bg-[#151D2C] md:left-1/2 md:-translate-x-1/2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#3F5281]" />
              </span>

              {/* Content Card */}
              <div
                className={`rounded-3xl border border-border bg-[#151D2C] p-6 shadow-[0_10px_30px_rgba(11,14,20,0.04)] transition-colors hover:border-[#3F5281]/60 ${
                  isLeft ? "md:text-right" : "md:text-left"
                }`}
              >
                <div
                  className={`flex flex-wrap items-center gap-2 ${
                    isLeft ? "md:justify-end" : "md:justify-start"
                  }`}
                >
                  <Badge className="rounded-full bg-[#263858] text-[#F4F6FA] hover:bg-[#263858]">
                    {item.yearLabel}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="rounded-full border-border text-[#B8BEC9]"
                  >
                    {item.category}
                  </Badge>
                </div>

                <h2 className="mt-4 font-heading text-xl font-bold text-[#F4F6FA]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#B8BEC9]">
                  {item.summary}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#B8BEC9]/90">
                  {item.details}
                </p>

                {item.structureChangeNote && (
                  <div
                    className={`mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#08090D] px-3 py-2 text-xs text-[#F4F6FA] ${
                      isLeft ? "md:ml-auto" : ""
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5 shrink-0 text-[#AAB8D5]" />
                    <span>{item.structureChangeNote}</span>
                  </div>
                )}
              </div>

              {/* Photo Reveal Slot */}
              <motion.div
                initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: 0.12 }}
                className="mt-4 flex flex-col justify-center md:mt-0"
              >
                <div className="flex aspect-[16/10] flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-[#08090D] p-6 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#151D2C] text-[#AAB8D5] shadow-xs">
                    <ImageIcon className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-xs font-medium text-[#F4F6FA]">
                    {item.imageCaption ?? "Dokumentasi Foto Sejarah"}
                  </p>
                  <p className="mt-1 text-[11px] text-[#B8BEC9]">
                    Dikelola melalui Admin → Community History
                  </p>
                </div>
              </motion.div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
