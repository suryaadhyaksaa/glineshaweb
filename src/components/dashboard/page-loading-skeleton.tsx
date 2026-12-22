export function PageLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-56 rounded-lg bg-[#DDE3EE]" />
        <div className="h-4 w-80 max-w-full rounded-md bg-[#263858]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-28 rounded-2xl border border-[#29354B] bg-[#151D2C]" />
        <div className="h-28 rounded-2xl border border-[#29354B] bg-[#151D2C]" />
        <div className="h-28 rounded-2xl border border-[#29354B] bg-[#151D2C]" />
      </div>

      <div className="h-72 rounded-2xl border border-[#29354B] bg-[#151D2C]" />
    </div>
  );
}