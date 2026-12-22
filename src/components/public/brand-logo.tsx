import Image from "next/image";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/config/site";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  subtitle?: string;
  inverted?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-8 w-8 rounded-lg",
  md: "h-9 w-9 rounded-lg",
  lg: "h-12 w-12 rounded-xl",
};

export function BrandLogo({
  size = "md",
  showText = true,
  subtitle,
  inverted = false,
  className,
}: BrandLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <div
        className={cn(
          "relative shrink-0 overflow-hidden border bg-[#151D2C] p-0.5 transition-transform duration-300 group-hover:scale-105",
          inverted ? "border-white/15 shadow-sm" : "border-[#29354B]",
          SIZE_CLASSES[size]
        )}
      >
        <Image
          src="/images/logo-glinesha.jpg"
          alt={`Logo ${SITE_CONFIG.brandName}`}
          fill
          sizes="48px"
          className="object-contain"
          priority
        />
      </div>

      {showText && (
        <div className="leading-tight">
          <span
            className={cn(
              "block font-heading text-sm font-bold tracking-[0.16em] sm:text-[15px]",
              inverted ? "text-white" : "text-[#F4F6FA]"
            )}
          >
            {SITE_CONFIG.brandName}
          </span>
          {subtitle && (
            <span
              className={cn(
                "mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.12em]",
                inverted ? "text-[#A8B6DB]" : "text-[#AAB8D5]"
              )}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}