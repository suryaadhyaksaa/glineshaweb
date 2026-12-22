import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  CalendarDays,
  History,
  Mail,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/motion-primitives";
import {
  getCommunityHistory,
  getPublicAchievements,
  getPublicActivities,
  getPublicMeetings,
  getPublicMembers,
} from "@/services/content.service";

export async function HomeExtendedSections() {
  const [members, history, achievements, activities, meetings] =
    await Promise.all([
      getPublicMembers(),
      getCommunityHistory(),
      getPublicAchievements(),
      getPublicActivities(),
      getPublicMeetings(),
    ]);

  return (
    <>
      {/* 6. Our Members Preview */}
      <section className="border-t border-border bg-[#08090D] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <ScrollReveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#AAB8D5]">
                Anggota Komunitas
              </p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#F4F6FA] sm:text-4xl">
                9 Anggota Aktif Glinesha
              </h2>
              <p className="mt-2.5 text-sm text-[#B8BEC9] sm:text-base">
                Profil publik anggota dikelola Admin dan terhubung dengan sistem
                rotasi tanggung jawab rapat otomatis.
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.1}>
              <Button
                asChild
                variant="outline"
                className="rounded-full border-border bg-[#151D2C] text-[#F4F6FA]"
              >
                <Link
                  href="/members"
                  className="inline-flex items-center gap-2"
                >
                  Lihat Semua Anggota
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </ScrollReveal>
          </div>

          <StaggerContainer className="mt-10 grid gap-4 sm:grid-cols-3 lg:grid-cols-9">
            {members.map((member) => (
              <StaggerItem key={member.id}>
                <Link
                  href="/members"
                  className="group flex flex-col items-center rounded-2xl border border-border bg-[#151D2C] p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#3F5281]"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#263858] font-heading text-sm font-bold text-[#F4F6FA] transition-colors group-hover:bg-[#263858] group-hover:text-white">
                    {member.avatarInitials}
                  </div>
                  <p className="mt-3 line-clamp-1 font-heading text-xs font-semibold text-[#F4F6FA]">
                    {member.fullName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#B8BEC9]">
                    Slot #{member.slotNumber}
                  </p>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 7 & 8. Community History + Achievements Preview */}
      <section className="border-t border-border bg-[#151D2C] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            {/* History Preview */}
            <ScrollReveal>
              <div className="flex h-full flex-col justify-between rounded-3xl border border-border bg-[#08090D] p-7 sm:p-8">
                <div>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AAB8D5]">
                      <History className="h-4 w-4" />
                      Sejarah Komunitas
                    </span>
                    <Link
                      href="/history"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#F4F6FA] hover:text-[#AAB8D5]"
                    >
                      Timeline Interaktif
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <h2 className="mt-3 font-heading text-2xl font-bold text-[#F4F6FA]">
                    Jejak Perjalanan Glinesha
                  </h2>

                  <div className="mt-6 space-y-4 border-l-2 border-[#E6ECF8] pl-5">
                    {history.map((item) => (
                      <div key={item.id} className="relative">
                        <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#3F5281]" />
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#AAB8D5]">
                          {item.yearLabel}
                        </p>
                        <h3 className="font-heading text-sm font-semibold text-[#F4F6FA]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#B8BEC9]">
                          {item.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Achievements Preview */}
            <ScrollReveal delay={0.1}>
              <div className="flex h-full flex-col justify-between rounded-3xl border border-border bg-[#08090D] p-7 sm:p-8">
                <div>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AAB8D5]">
                      <Award className="h-4 w-4" />
                      Pencapaian
                    </span>
                    <Link
                      href="/achievements"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#F4F6FA] hover:text-[#AAB8D5]"
                    >
                      Selengkapnya
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <h2 className="mt-3 font-heading text-2xl font-bold text-[#F4F6FA]">
                    Rekam Jejak & Capaian
                  </h2>

                  <div className="mt-6 space-y-4">
                    {achievements.map((ach) => (
                      <div
                        key={ach.id}
                        className="rounded-2xl border border-border bg-[#151D2C] p-4"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <Badge
                            variant="secondary"
                            className="rounded-full bg-[#08090D] text-[11px] text-[#B8BEC9]"
                          >
                            {ach.category}
                          </Badge>
                          <span className="text-xs font-medium text-[#AAB8D5]">
                            {ach.yearLabel}
                          </span>
                        </div>
                        <h3 className="mt-2.5 font-heading text-sm font-semibold text-[#F4F6FA]">
                          {ach.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#B8BEC9]">
                          {ach.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 9 & 10. Latest Activities & Upcoming Meetings */}
      <section className="border-t border-border bg-[#08090D] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Latest Activities */}
            <div className="lg:col-span-7">
              <ScrollReveal>
                <div className="flex items-end justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#AAB8D5]">
                      Aktivitas Terbaru
                    </p>
                    <h2 className="mt-2 font-heading text-2xl font-bold text-[#F4F6FA] sm:text-3xl">
                      Kegiatan & Dokumentasi
                    </h2>
                  </div>
                  <Link
                    href="/activities"
                    className="text-xs font-medium text-[#F4F6FA] underline decoration-[#4B629D] underline-offset-4"
                  >
                    Semua aktivitas
                  </Link>
                </div>

                <div className="mt-6 space-y-3.5">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-2xl border border-border bg-[#151D2C] p-5 transition-colors hover:border-[#3F5281]/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge
                          variant="secondary"
                          className="rounded-full bg-[#263858] text-[11px] text-[#F4F6FA]"
                        >
                          <Activity className="mr-1 h-3 w-3" />
                          {act.category}
                        </Badge>
                        <span className="text-xs text-[#B8BEC9]">
                          {act.dateLabel}
                        </span>
                      </div>
                      <h3 className="mt-2.5 font-heading text-base font-semibold text-[#F4F6FA]">
                        {act.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#B8BEC9]">
                        {act.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            </div>

            {/* Upcoming Public Meetings */}
            <div className="lg:col-span-5">
              <ScrollReveal delay={0.1}>
                <div className="flex items-end justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#AAB8D5]">
                      Transparansi Jadwal
                    </p>
                    <h2 className="mt-2 font-heading text-2xl font-bold text-[#F4F6FA] sm:text-3xl">
                      Rapat Mendatang
                    </h2>
                  </div>
                  <Link
                    href="/meetings"
                    className="text-xs font-medium text-[#F4F6FA] underline decoration-[#4B629D] underline-offset-4"
                  >
                    Buka kalender
                  </Link>
                </div>

                <div className="mt-6 space-y-4">
                  {meetings.map((meeting) => (
                    <div
                      key={meeting.id}
                      className="rounded-2xl border border-border bg-[#151D2C] p-6"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#AAB8D5]">
                          <CalendarDays className="h-4 w-4" />
                          {meeting.meetingCode}
                        </span>
                        <Badge
                          variant="outline"
                          className="rounded-full border-[#3F5281]/40 bg-[#263858] text-[11px] text-[#F4F6FA]"
                        >
                          {meeting.statusLabel}
                        </Badge>
                      </div>
                      <h3 className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
                        {meeting.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#B8BEC9]">
                        {meeting.timeRangeWIB} • {meeting.publicLocation}
                      </p>
                      <div className="mt-4 grid gap-2 rounded-xl bg-[#08090D] p-3 text-xs">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[#B8BEC9]">PJR</span>
                          <span className="font-medium text-[#F4F6FA]">
                            {meeting.pjrName}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[#B8BEC9]">PJ Notulensi</span>
                          <span className="font-medium text-[#F4F6FA]">
                            {meeting.notulisName}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Contact CTA Section */}
      <section className="border-t border-border bg-[#151D2C] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#0B0E14] bg-[#263858] p-8 text-white sm:p-12 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#AAB8D5]">
                  <Mail className="h-4 w-4" />
                  Terhubung dengan Glinesha
                </span>
                <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                  Ingin berkolaborasi, mengajukan layanan, atau bertanya seputar
                  program pembelajaran?
                </h2>
                <p className="mt-2.5 text-sm text-white/70">
                  Kirimkan pesan langsung melalui halaman kontak resmi komunitas
                  atau lihat struktur organisasi kami.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="rounded-full bg-[#3F5281] px-6 text-[#F4F6FA] hover:bg-[#263858]"
                >
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2"
                  >
                    Hubungi Kami
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full border-white/20 bg-transparent px-6 text-white hover:bg-[#151D2C]/10 hover:text-white"
                >
                  <Link
                    href="/structure"
                    className="inline-flex items-center gap-2"
                  >
                    <Users className="h-4 w-4" />
                    Struktur Organisasi
                  </Link>
                </Button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
