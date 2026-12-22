export function PublicPageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 lg:px-8 animate-pulse">
      <div className="space-y-3">
        <div className="h-5 w-32 rounded-md bg-[#263858]" />
        <div className="h-9 w-80 max-w-full rounded-lg bg-[#DDE3EE]" />
        <div className="h-4 w-96 max-w-full rounded-md bg-[#263858]" />
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="h-52 rounded-2xl border border-[#29354B] bg-[#151D2C]" />
        <div className="h-52 rounded-2xl border border-[#29354B] bg-[#151D2C]" />
        <div className="h-52 rounded-2xl border border-[#29354B] bg-[#151D2C]" />
      </div>
    </div>
  );
}