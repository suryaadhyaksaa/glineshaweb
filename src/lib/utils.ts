import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const DEFAULT_TIMEZONE = "Asia/Jakarta";

/**
 * Format tanggal standar Indonesia dengan zona waktu Asia/Jakarta (WIB).
 */
export function formatDateID(
  date: Date | string,
  pattern = "EEEE, dd MMMM yyyy"
): string {
  const parsedDate = typeof date === "string" ? new Date(date) : date;
  const jakartaDate = new Date(
    parsedDate.toLocaleString("en-US", { timeZone: DEFAULT_TIMEZONE })
  );
  return format(jakartaDate, pattern, { locale: idLocale });
}

/**
 * Format jam standar Indonesia (WIB).
 */
export function formatTimeID(date: Date | string): string {
  const parsedDate = typeof date === "string" ? new Date(date) : date;
  const jakartaDate = new Date(
    parsedDate.toLocaleString("en-US", { timeZone: DEFAULT_TIMEZONE })
  );
  return `${format(jakartaDate, "HH:mm", { locale: idLocale })} WIB`;
}