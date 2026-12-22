"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import "./marquee.css";

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RotatingTextSwapProps {
  phrases: string[];
  intervalMs?: number;
  className?: string;
}

/**
 * Efek teks berganti (swapping) secara vertikal dengan transisi halus.
 * Berhenti otomatis saat kursor hover agar pengunjung nyaman membaca.
 */
export function RotatingTextSwap({
  phrases,
  intervalMs = 3200,
  className,
}: RotatingTextSwapProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || phrases.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, phrases.length, intervalMs]);

  if (prefersReducedMotion) {
    return <span className={cn("inline-block", className)}>{phrases[0]}</span>;
  }

  return (
    <span
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={cn(
        "relative inline-flex overflow-hidden align-bottom py-0.5",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={phrases[activeIndex]}
          initial={{ y: "85%", opacity: 0, filter: "blur(4px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-85%", opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.48, ease: SMOOTH_EASE }}
          className="inline-block text-[#AAB8D5]"
        >
          {phrases[activeIndex]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface ScrollingTextMarqueeProps {
  items: string[];
  className?: string;
}

/**
 * Pita teks bergulir (scrolling marquee) tanpa jeda dengan efek pudar di kedua tepi.
 */
export function ScrollingTextMarquee({
  items,
  className,
}: ScrollingTextMarqueeProps) {
  return (
    <div
      className={cn(
        "glinesha-marquee-group relative w-full overflow-hidden border-y border-[#29354B] bg-[#151D2C]/80 py-3.5 backdrop-blur-xs",
        className
      )}
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
      }}
    >
      <div className="glinesha-marquee-track">
        {[0, 1].map((trackIndex) => (
          <div
            key={trackIndex}
            aria-hidden={trackIndex === 1}
            className="flex shrink-0 items-center"
          >
            {items.map((item, idx) => (
              <div
                key={`${trackIndex}-${idx}`}
                className="flex items-center gap-6 pr-6"
              >
                <span className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-[#F4F6FA] sm:text-[13px]">
                  {item}
                </span>
                <span className="h-1.5 w-1.5 shrink-0 bg-[#3F5281]" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}