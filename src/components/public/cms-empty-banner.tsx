import { Info } from "lucide-react";

export function CmsEmptyBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#3F5281]/35 bg-[#263858] px-4 py-3.5 text-xs leading-relaxed text-[#F4F6FA]">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#AAB8D5]" />
      <p>{message}</p>
    </div>
  );
}
