"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface BrandBackgroundProps {
  variant?: "global" | "hero" | "auth";
  className?: string;
}

/**
 * Latar belakang arsitektural Glinesha:
 * - Palet sejuk Steel Cobalt (#4B629D), Silver (#A8B0BE), dan Off-White (#F4F6FA)
 * - Garis siku geometris 90 derajat yang terinspirasi dari struktur labirin logo
 * - Watermark logo halus dengan radial fade agar keterbacaan konten tetap tajam
 */
export function BrandBackground({
  variant = "global",
  className,
}: BrandBackgroundProps) {
  const prefersReducedMotion = useReducedMotion();

  const imageOpacity =
    variant === "hero"
      ? "opacity-[0.065]"
      : variant === "auth"
      ? "opacity-[0.08]"
      : "opacity-[0.035]";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none overflow-hidden select-none",
        variant === "global" ? "fixed inset-0 -z-10" : "absolute inset-0",
        className
      )}
    >
      {/* Base Surface */}
      <div className="absolute inset-0 bg-[#08090D]" />

      {/* Architectural Micro Grid */}
      <div
        className="absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #DDE3EE 1px, transparent 1px), linear-gradient(to bottom, #DDE3EE 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 85% 70% at 50% 25%, black 15%, transparent 92%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 70% at 50% 25%, black 15%, transparent 92%)",
        }}
      />

      {/* Watermark Logo Glinesha (halus & seimbang) */}
      <motion.div
        className="absolute inset-0"
        animate={
          prefersReducedMotion || variant === "global"
            ? undefined
            : { scale: [1, 1.025, 1] }
        }
        transition={{
          duration: 28,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <Image
          src="/images/logo-glinesha.jpg"
          alt=""
          fill
          sizes="100vw"
          quality={75}
          className={cn(
            "object-contain object-center mix-blend-multiply grayscale-[20%]",
            imageOpacity
          )}
          style={{
            maskImage:
              "radial-gradient(ellipse 65% 65% at 50% 42%, black 15%, transparent 90%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 65% 65% at 50% 42%, black 15%, transparent 90%)",
          }}
        />
      </motion.div>

      {/* Sharp Right-Angled Labyrinth Geometric Motifs (echoing the logo) */}
      <svg
        className="absolute -top-8 right-0 h-[460px] w-[460px] text-[#AAB8D5]/[0.12] sm:h-[620px] sm:w-[620px]"
        viewBox="0 0 600 600"
        fill="none"
      >
        <path
          d="M160 0 V140 H480 V420 H300 V280 H390"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M230 0 V70 H540 V490 H230 V210 H430"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <rect
          x="335"
          y="315"
          width="110"
          height="70"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>

      {/* Bottom-left subtle stepped accent */}
      <svg
        className="absolute -bottom-12 -left-10 h-[340px] w-[340px] text-[#AAB8D5]/[0.09]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <path
          d="M0 160 H180 V320 H400"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M0 220 H120 V360 H340"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>

      {/* Subtle Cool Steel Cobalt Ambient Glow */}
      <motion.div
        className="absolute -top-24 right-[10%] h-80 w-80 rounded-full bg-[#3F5281]/[0.08] blur-3xl sm:h-[420px] sm:w-[420px]"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, 18, -10, 0], y: [0, -12, 10, 0] }
        }
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute -bottom-24 left-[5%] h-72 w-72 rounded-full bg-[#A8B0BE]/[0.16] blur-3xl sm:h-96 sm:w-96"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, -12, 12, 0], y: [0, 12, -10, 0] }
        }
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Clean Readability Fade */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#F4F6FA]/45 via-[#F4F6FA]/65 to-[#F4F6FA]/92" />
    </div>
  );
}