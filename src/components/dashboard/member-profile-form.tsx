"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveMyProfileAction } from "@/app/dashboard/profile/actions";

export interface MemberSelfProfileData {
  email: string;
  role: string;
  memberNumber: number | null;
  fullName: string;
  position: string;
  division: string;
  period: string;
  phone: string;
  bio: string;
  avatarUrl: string;
  includeInRotation: boolean;
  showInPublicStructure: boolean;
  isSyncedToStructure: boolean;
  activeRotationCount: number;
}

export function MemberProfileForm({
  initialData,
}: {
  initialData: MemberSelfProfileData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [fullName, setFullName] = useState(initialData.fullName);
  const [position, setPosition] = useState(initialData.position);
  const [division, setDivision] = useState(initialData.division);
  const [period, setPeriod] = useState(initialData.period);
  const [phone, setPhone] = useState(initialData.phone);
  const [bio, setBio] = useState(initialData.bio);
  const [avatarUrl, setAvatarUrl] = useState(initialData.avatarUrl);
  const [includeInRotation, setIncludeInRotation] = useState(
    initialData.includeInRotation
  );
  const [showInPublicStructure, setShowInPublicStructure] = useState(
    initialData.showInPublicStructure
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveMyProfileAction({
        fullName,
        position,
        division,
        period,
        phone,
        bio,
        avatarUrl,
        includeInRotation,
        showInPublicStructure,
      });

      if (res.success) {
        toast.success("Profil Tersinkronisasi", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Menyimpan Profil", { description: res.message });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Profil & Data Diri Anggota
          </h1>
          <p className="mt-1 text-sm text-[#B8BEC9]">
            Data yang Anda isi di sini otomatis tersinkron ke halaman Admin,
            Struktur Organisasi website publik, dan antrean Rotasi PJR &
            Notulensi.
          </p>
        </div>

        <Link
          href="/structure"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#29354B] bg-[#151D2C] px-3.5 py-2 text-xs font-semibold text-[#AAB8D5] hover:border-[#3F5281]"
        >
          Lihat Struktur Publik
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Status Sinkronisasi Live */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-medium text-[#B8BEC9]">
              Admin Members
            </span>
            <ShieldCheck className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <p className="mt-2 font-heading text-sm font-bold text-[#F4F6FA]">
            {initialData.memberNumber
              ? `Anggota #${initialData.memberNumber}`
              : "Terdaftar Aktif"}
          </p>
          <p className="mt-0.5 text-[11px] text-[#B8BEC9]">
            {initialData.email} ({initialData.role})
          </p>
        </div>

        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-medium text-[#B8BEC9]">
              Organization Structure
            </span>
            <Globe className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Badge
              className={
                initialData.isSyncedToStructure
                  ? "rounded-md bg-emerald-100 text-[11px] text-emerald-800"
                  : "rounded-md bg-amber-100 text-[11px] text-amber-800"
              }
            >
              {initialData.isSyncedToStructure
                ? "Tersinkron di Struktur"
                : "Belum Disinkronkan"}
            </Badge>
          </div>
          <p className="mt-1 text-[11px] text-[#B8BEC9]">
            {showInPublicStructure
              ? "Tampil di halaman publik /structure"
              : "Tersimpan sebagai Draft di Admin"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C] p-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-medium text-[#B8BEC9]">
              Rotation Management
            </span>
            <RefreshCw className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Badge
              className={
                includeInRotation
                  ? "rounded-md bg-[#3F5281] text-[11px] text-white"
                  : "rounded-md bg-[#08090D] text-[11px] text-[#B8BEC9]"
              }
            >
              {includeInRotation ? "Aktif dalam Rotasi" : "Tidak Ikut Rotasi"}
            </Badge>
          </div>
          <p className="mt-1 text-[11px] text-[#B8BEC9]">
            {initialData.activeRotationCount > 0
              ? `Terdaftar di ${initialData.activeRotationCount} siklus aktif`
              : "Otomatis masuk saat siklus rotasi aktif"}
          </p>
        </div>
      </div>

      {/* Form Input Data Diri */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-6 lg:grid-cols-[1fr_320px]"
      >
        <div className="space-y-5 rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
          <h2 className="inline-flex items-center gap-2 font-heading text-base font-bold text-[#F4F6FA]">
            <UserCheck className="h-4 w-4 text-[#AAB8D5]" />
            Identitas & Peran Komunitas
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="p-fullname" className="text-xs">
                Nama Lengkap *
              </Label>
              <Input
                id="p-fullname"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="h-10 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-position" className="text-xs">
                Jabatan / Peran *
              </Label>
              <Input
                id="p-position"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Misal: Anggota Inti / Lead UI-UX / Sekretaris"
                className="h-10 rounded-lg"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="p-division" className="text-xs">
                Divisi
              </Label>
              <Input
                id="p-division"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                placeholder="Teknologi / Kreatif / Riset"
                className="h-10 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-period" className="text-xs">
                Periode Kepengurusan
              </Label>
              <Input
                id="p-period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="2025–2026"
                className="h-10 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-phone" className="text-xs">
                WhatsApp / No. HP (Internal)
              </Label>
              <Input
                id="p-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="h-10 rounded-lg"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-avatar" className="text-xs">
              URL Foto Profil (Opsional)
            </Label>
            <Input
              id="p-avatar"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="h-10 rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-bio" className="text-xs">
              Bio Singkat (Tampil di Struktur Organisasi Publik)
            </Label>
            <Textarea
              id="p-bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan keahlian, fokus kontribusi, atau peran Anda di GLINESHA..."
              className="rounded-lg"
            />
          </div>

          <div className="space-y-3 rounded-xl border border-[#29354B] bg-[#08090D] p-4">
            <p className="text-xs font-semibold text-[#F4F6FA]">
              Pengaturan Sinkronisasi Otomatis
            </p>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#F4F6FA]">
              <input
                type="checkbox"
                checked={showInPublicStructure}
                onChange={(e) => setShowInPublicStructure(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#3F5281]"
              />
              <span>
                <strong>Tampilkan di Struktur Organisasi Publik</strong> — Nama,
                jabatan, divisi, bio, dan foto Anda langsung diterbitkan ke{" "}
                <code className="rounded bg-[#151D2C] px-1 py-0.5">/structure</code>{" "}
                dan <code className="rounded bg-[#151D2C] px-1 py-0.5">/about</code>.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#F4F6FA]">
              <input
                type="checkbox"
                checked={includeInRotation}
                onChange={(e) => setIncludeInRotation(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#3F5281]"
              />
              <span>
                <strong>Masuk ke Rotation Management (PJR & Notulensi)</strong>{" "}
                — Nama Anda otomatis dimasukkan ke antrean siklus aktif PJR dan
                Notulensi.
              </span>
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={isPending}
              className="h-10 rounded-lg bg-[#263858] px-6 text-sm text-white hover:bg-[#3F5281]"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Simpan & Sinkronkan Data
            </Button>
          </div>
        </div>

        {/* Live Card Preview (Tampilan di halaman Publik /structure) */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B8BEC9]">
            Pratinjau Kartu di Halaman Publik
          </p>

          <article className="overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C]">
            {avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img loading="lazy" decoding="async"
                src={avatarUrl}
                alt={fullName || "Foto profil"}
                className="h-48 w-full object-cover"
              />
            ) : (
              <div className="flex h-36 items-center justify-center bg-[#263858] font-heading text-3xl font-bold text-[#A8B6DB]">
                {(fullName || "GL").slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                {division && (
                  <Badge className="rounded-md bg-[#263858] text-[11px] text-[#F4F6FA]">
                    {division}
                  </Badge>
                )}
                {period && (
                  <span className="font-mono text-[11px] text-[#B8BEC9]">
                    {period}
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 font-heading text-lg font-bold text-[#F4F6FA]">
                {fullName || "Nama Lengkap Anda"}
              </h3>
              <p className="text-xs font-semibold text-[#AAB8D5]">
                {position || "Jabatan / Peran"}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#B8BEC9]">
                {bio ||
                  "Bio singkat Anda akan ditampilkan di halaman Struktur Organisasi publik GLINESHA."}
              </p>
            </div>
          </article>

          <div className="rounded-xl border border-[#29354B] bg-[#151D2C] p-4 text-xs text-[#B8BEC9]">
            <p className="inline-flex items-center gap-1.5 font-semibold text-[#F4F6FA]">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              Sinkronisasi 4 Arah Otomatis
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>Admin Console → Members</li>
              <li>Admin Console → Organization Structure</li>
              <li>Website Publik → /structure & /about</li>
              <li>Admin & Member → Rotation Management</li>
            </ul>
          </div>
        </div>
      </form>
    </div>
  );
}