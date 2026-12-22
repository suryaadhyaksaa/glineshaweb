import { Suspense } from "react";
import { RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { requireActiveMember } from "@/lib/auth/rbac";
import {
  getRotationOverview,
  type RotationCycleWithQueue,
} from "@/services/rotation.service";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Rotasi Saya",
};

async function MemberRotationContent() {
  const profile = await requireActiveMember("/dashboard/rotation");
  const supabase = await createClient();
  const { pjrCycle, notulenCycle } = await getRotationOverview(supabase);

  const renderQueuePanel = (
    title: string,
    cycle: RotationCycleWithQueue | null
  ) => (
    <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-5">
      <div className="flex items-center justify-between gap-2 border-b border-[#29354B] pb-4 flex-wrap">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-[#AAB8D5]" />
          <h2 className="font-heading text-base font-bold text-[#F4F6FA]">
            {title}
          </h2>
        </div>
        {cycle && (
          <Badge className="rounded-md bg-[#263858] text-white">
            Siklus #{cycle.cycle_number}
          </Badge>
        )}
      </div>

      {!cycle ? (
        <p className="py-8 text-center text-xs text-[#B8BEC9]">
          Siklus rotasi belum diinisialisasi oleh Admin.
        </p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {cycle.queue.map((item) => {
            const isMe = item.member_id === profile.id;
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-sm ${
                  isMe
                    ? "border-[#3F5281] bg-[#263858]"
                    : "border-[#29354B] bg-[#08090D]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#29354B] bg-[#151D2C] font-mono text-xs font-bold text-[#AAB8D5]">
                    {item.queue_order}
                  </span>
                  <div>
                    <p className="font-semibold text-[#F4F6FA]">
                      {item.member?.full_name ?? "Anggota"}
                      {isMe && (
                        <span className="ml-2 rounded-md bg-[#3F5281] px-1.5 py-0.5 text-[10px] text-white">
                          Anda
                        </span>
                      )}
                    </p>
                    {item.meeting && (
                      <p className="text-[11px] text-[#B8BEC9]">
                        {item.meeting.title} ({item.meeting.meeting_date})
                      </p>
                    )}
                  </div>
                </div>
                <Badge
                  variant="secondary"
                  className="rounded-md bg-[#151D2C] text-[11px] capitalize text-[#F4F6FA]"
                >
                  {item.status}
                </Badge>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
          Antrean Rotasi PJR & Notulensi
        </h1>
        <p className="mt-1 text-sm text-[#B8BEC9]">
          Transparansi giliran acak setiap siklus untuk seluruh anggota aktif
          GLINESHA.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {renderQueuePanel("Siklus PJR Aktif", pjrCycle)}
        {renderQueuePanel("Siklus Notulensi Aktif", notulenCycle)}
      </div>
    </div>
  );
}

export default function MemberRotationPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <MemberRotationContent />
    </Suspense>
  );
}