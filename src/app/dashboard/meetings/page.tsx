import { Suspense } from "react";
import { Calendar, Clock, ExternalLink, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { requireActiveMember } from "@/lib/auth/rbac";
import { PageLoadingSkeleton } from "@/components/dashboard/page-loading-skeleton";

export const metadata = {
  title: "Jadwal Rapat Internal",
};

async function MemberMeetingsContent() {
  const profile = await requireActiveMember("/dashboard/meetings");
  const supabase = await createClient();

  const { data: meetings } = await supabase
    .from("meetings")
    .select(
      `
      id, meeting_code, title, agenda, meeting_date, start_time, end_time,
      location_type, location_detail, meeting_link, status,
      meeting_assignments(
        role_type, member_id,
        member:profiles!meeting_assignments_member_id_fkey(full_name)
      )
    `
    )
    .order("meeting_date", { ascending: false })
    .order("start_time", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
          Jadwal Rapat Internal
        </h1>
        <p className="mt-1 text-sm text-[#B8BEC9]">
          Seluruh agenda, tautan rapat, serta petugas PJR dan Notulensi aktif.
        </p>
      </div>

      {!meetings || meetings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-10 text-center text-sm text-[#B8BEC9]">
          Belum ada jadwal rapat yang ditetapkan oleh Admin.
        </div>
      ) : (
        <div className="space-y-4">
          {meetings.map((m) => {
            const assignments = Array.isArray(m.meeting_assignments)
              ? m.meeting_assignments
              : [];
            const pjr = assignments.find((a) => a.role_type === "pjr");
            const notulen = assignments.find((a) => a.role_type === "notulen");
            const pjrProfile = pjr
              ? Array.isArray(pjr.member)
                ? pjr.member[0]
                : pjr.member
              : null;
            const notulenProfile = notulen
              ? Array.isArray(notulen.member)
                ? notulen.member[0]
                : notulen.member
              : null;
            const isMyDuty =
              pjr?.member_id === profile.id || notulen?.member_id === profile.id;

            return (
              <article
                key={m.id}
                className={`rounded-2xl border bg-[#151D2C] p-5 sm:p-6 ${
                  isMyDuty ? "border-[#3F5281]" : "border-[#29354B]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {m.meeting_code && (
                      <span className="font-mono text-xs font-semibold text-[#AAB8D5]">
                        {m.meeting_code}
                      </span>
                    )}
                    <Badge className="rounded-md bg-[#263858] text-[11px] capitalize text-[#F4F6FA]">
                      {m.status}
                    </Badge>
                    {isMyDuty && (
                      <Badge className="rounded-md bg-[#3F5281] text-[11px] text-white">
                        Tugas Anda
                      </Badge>
                    )}
                  </div>
                </div>

                <h2 className="mt-2 font-heading text-lg font-bold text-[#F4F6FA]">
                  {m.title}
                </h2>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#B8BEC9]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#AAB8D5]" />
                    {m.meeting_date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#AAB8D5]" />
                    {m.start_time.slice(0, 5)}
                    {m.end_time ? ` – ${m.end_time.slice(0, 5)}` : ""} WIB
                  </span>
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <MapPin className="h-3.5 w-3.5 text-[#AAB8D5]" />
                    {m.location_type}
                    {m.location_detail ? ` • ${m.location_detail}` : ""}
                  </span>
                  {m.meeting_link && (
                    <a
                      href={m.meeting_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#AAB8D5] hover:underline"
                    >
                      Gabung Rapat
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {m.agenda && (
                  <p className="mt-3 rounded-xl bg-[#08090D] p-3 text-xs leading-relaxed text-[#B8BEC9] whitespace-pre-line">
                    <strong className="text-[#F4F6FA]">Agenda:</strong> {m.agenda}
                  </p>
                )}

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-2.5 rounded-xl bg-[#08090D] px-4 py-3 text-xs">
                    <Users className="h-4 w-4 text-[#AAB8D5]" />
                    <div>
                      <p className="text-[#B8BEC9]">PJR</p>
                      <p className="font-semibold text-[#F4F6FA]">
                        {pjrProfile?.full_name ?? "Belum ditetapkan"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl bg-[#08090D] px-4 py-3 text-xs">
                    <Users className="h-4 w-4 text-[#F4F6FA]" />
                    <div>
                      <p className="text-[#B8BEC9]">Notulensi</p>
                      <p className="font-semibold text-[#F4F6FA]">
                        {notulenProfile?.full_name ?? "Belum ditetapkan"}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MemberMeetingsPage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <MemberMeetingsContent />
    </Suspense>
  );
}