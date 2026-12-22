"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileLock2,
  List,
  MapPin,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PublicMeetingItem } from "@/types/public";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export function PublicMeetingsView({
  meetings,
}: {
  meetings: PublicMeetingItem[];
}) {
  // Default awal diarahkan ke bulan rapat pertama (atau Desember 2026) agar aman dari hydration mismatch
  const initialDateParts = useMemo(() => {
    const first = meetings[0]?.meetingDateISO ?? "2026-12-01";
    const [y, m] = first.split("-").map(Number);
    return { year: y || 2026, month: (m || 12) - 1 };
  }, [meetings]);

  const [currentYear, setCurrentYear] = useState(initialDateParts.year);
  const [currentMonth, setCurrentMonth] = useState(initialDateParts.month);

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  const meetingsByDate = useMemo(() => {
    const map = new Map<string, PublicMeetingItem[]>();
    for (const meeting of meetings) {
      const existing = map.get(meeting.meetingDateISO) ?? [];
      existing.push(meeting);
      map.set(meeting.meetingDateISO, existing);
    }
    return map;
  }, [meetings]);

  const goPrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Privacy Notice: No Minutes Exposed */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#0B0E14]/15 bg-[#151D2C] p-4 text-xs text-[#B8BEC9]">
        <FileLock2 className="mt-0.5 h-4 w-4 shrink-0 text-[#AAB8D5]" />
        <p className="leading-relaxed">
          <strong className="text-[#F4F6FA]">Kebijakan Privasi Rapat:</strong>{" "}
          Halaman publik hanya menampilkan judul rapat, tanggal, waktu, lokasi
          publik, Penanggung Jawab Rapat (PJR), Penanggung Jawab Notulensi, dan
          status jadwal. <strong>Isi notulensi bersifat internal</strong> dan
          hanya dapat diakses anggota yang sudah login.
        </p>
      </div>

      <Tabs defaultValue="list" className="w-full">
        <TabsList className="grid w-full max-w-xs grid-cols-2 rounded-full bg-[#151D2C] p-1 border border-border">
          <TabsTrigger value="list" className="rounded-full text-xs">
            <List className="mr-1.5 h-3.5 w-3.5" />
            Daftar Jadwal
          </TabsTrigger>
          <TabsTrigger value="calendar" className="rounded-full text-xs">
            <CalendarDays className="mr-1.5 h-3.5 w-3.5" />
            Kalender
          </TabsTrigger>
        </TabsList>

        {/* List View */}
        <TabsContent value="list" className="mt-6 space-y-4">
          {meetings.map((meeting) => (
            <article
              key={meeting.id}
              className="rounded-3xl border border-border bg-[#151D2C] p-6 transition-colors hover:border-[#3F5281]/60"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[#AAB8D5]">
                  {meeting.meetingCode}
                </span>
                <Badge className="rounded-full bg-[#263858] text-[#F4F6FA] hover:bg-[#263858]">
                  {meeting.statusLabel}
                </Badge>
              </div>

              <h2 className="mt-3 font-heading text-xl font-bold text-[#F4F6FA]">
                {meeting.title}
              </h2>

              <div className="mt-4 grid gap-3 text-xs text-[#B8BEC9] sm:grid-cols-3">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#AAB8D5]" />
                  {meeting.meetingDateISO}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#AAB8D5]" />
                  {meeting.timeRangeWIB}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#AAB8D5]" />
                  {meeting.publicLocation}
                </span>
              </div>

              <div className="mt-5 grid gap-3 rounded-2xl bg-[#08090D] p-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 text-xs">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#AAB8D5]" />
                  <div>
                    <p className="text-[#B8BEC9]">
                      Penanggung Jawab Rapat (PJR)
                    </p>
                    <p className="mt-0.5 font-semibold text-[#F4F6FA]">
                      {meeting.pjrName}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-xs">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#F4F6FA]" />
                  <div>
                    <p className="text-[#B8BEC9]">Penanggung Jawab Notulensi</p>
                    <p className="mt-0.5 font-semibold text-[#F4F6FA]">
                      {meeting.notulisName}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </TabsContent>

        {/* Calendar View */}
        <TabsContent value="calendar" className="mt-6">
          <div className="rounded-3xl border border-border bg-[#151D2C] p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-heading text-lg font-bold text-[#F4F6FA]">
                {MONTH_NAMES_ID[currentMonth]} {currentYear}
              </h2>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={goPrevMonth}
                  aria-label="Bulan sebelumnya"
                  className="h-8 w-8 rounded-full"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={goNextMonth}
                  aria-label="Bulan berikutnya"
                  className="h-8 w-8 rounded-full"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-[#B8BEC9]">
              {WEEKDAYS_ID.map((day) => (
                <div key={day} className="py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-2">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[72px] rounded-xl bg-[#08090D]"
                />
              ))}

              {Array.from({ length: daysInMonth }, (_, idx) => {
                const day = idx + 1;
                const dateKey = `${currentYear}-${String(
                  currentMonth + 1,
                ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const dayMeetings = meetingsByDate.get(dateKey) ?? [];

                return (
                  <div
                    key={dateKey}
                    className={`min-h-[72px] rounded-xl border p-2 text-xs transition-colors ${
                      dayMeetings.length > 0
                        ? "border-[#3F5281] bg-[#263858]"
                        : "border-border/70 bg-[#151D2C]"
                    }`}
                  >
                    <span className="font-medium text-[#F4F6FA]">{day}</span>
                    {dayMeetings.map((m) => (
                      <div
                        key={m.id}
                        className="mt-1.5 truncate rounded-md bg-[#263858] px-1.5 py-0.5 text-[10px] font-medium text-white"
                        title={m.title}
                      >
                        {m.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
