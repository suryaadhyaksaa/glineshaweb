"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  saveSiteSettingsAction,
  type SiteSettingsValues,
} from "@/app/admin/cms-actions";

interface SettingsManagerProps {
  initialValues: SiteSettingsValues;
}

export function SettingsManager({ initialValues }: SettingsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<SiteSettingsValues>(initialValues);

  const update = (key: keyof SiteSettingsValues, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSiteSettingsAction(form);
      if (res.success) {
        toast.success("Pengaturan Tersimpan", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Menyimpan", { description: res.message });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Site Settings
          </h1>
          <p className="mt-1 text-sm text-[#B8BEC9]">
            Atur identitas utama, visi & misi, kontak resmi, serta media sosial
            GLINESHA.
          </p>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="h-10 rounded-lg bg-[#263858] px-5 text-sm text-white hover:bg-[#3F5281]"
        >
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Simpan Pengaturan
        </Button>
      </div>

      {/* Identitas Komunitas */}
      <div className="space-y-4 rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
        <h2 className="inline-flex items-center gap-2 font-heading text-base font-bold text-[#F4F6FA]">
          <Globe className="h-4 w-4 text-[#AAB8D5]" />
          Identitas & Profil Komunitas
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="s-name" className="text-xs">
              Nama Komunitas
            </Label>
            <Input
              id="s-name"
              value={form.community_name}
              onChange={(e) => update("community_name", e.target.value)}
              className="h-10 rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s-tagline" className="text-xs">
              Tagline Resmi
            </Label>
            <Input
              id="s-tagline"
              value={form.tagline}
              onChange={(e) => update("tagline", e.target.value)}
              className="h-10 rounded-lg"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="s-about" className="text-xs">
            Deskripsi Singkat (Hero / Footer)
          </Label>
          <Textarea
            id="s-about"
            rows={3}
            value={form.about_short}
            onChange={(e) => update("about_short", e.target.value)}
            className="rounded-lg"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="s-vision" className="text-xs">
              Visi GLINESHA
            </Label>
            <Textarea
              id="s-vision"
              rows={3}
              value={form.vision}
              onChange={(e) => update("vision", e.target.value)}
              className="rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s-mission" className="text-xs">
              Misi GLINESHA
            </Label>
            <Textarea
              id="s-mission"
              rows={3}
              value={form.mission}
              onChange={(e) => update("mission", e.target.value)}
              className="rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Kontak & Media Sosial */}
      <div className="space-y-4 rounded-2xl border border-[#29354B] bg-[#151D2C] p-6">
        <h2 className="font-heading text-base font-bold text-[#F4F6FA]">
          Kontak Resmi & Media Sosial
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="s-email" className="text-xs">
              Email Resmi
            </Label>
            <Input
              id="s-email"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className="h-10 rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s-phone" className="text-xs">
              WhatsApp / Telepon
            </Label>
            <Input
              id="s-phone"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="h-10 rounded-lg"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="s-address" className="text-xs">
            Lokasi / Sekretariat
          </Label>
          <Input
            id="s-address"
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            className="h-10 rounded-lg"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="s-ig" className="text-xs">
              Instagram URL
            </Label>
            <Input
              id="s-ig"
              type="url"
              value={form.instagram_url}
              onChange={(e) => update("instagram_url", e.target.value)}
              placeholder="https://instagram.com/glinesha"
              className="h-10 rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s-li" className="text-xs">
              LinkedIn URL
            </Label>
            <Input
              id="s-li"
              type="url"
              value={form.linkedin_url}
              onChange={(e) => update("linkedin_url", e.target.value)}
              placeholder="https://linkedin.com/company/glinesha"
              className="h-10 rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s-gh" className="text-xs">
              GitHub URL
            </Label>
            <Input
              id="s-gh"
              type="url"
              value={form.github_url}
              onChange={(e) => update("github_url", e.target.value)}
              placeholder="https://github.com/glinesha"
              className="h-10 rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s-yt" className="text-xs">
              YouTube URL
            </Label>
            <Input
              id="s-yt"
              type="url"
              value={form.youtube_url}
              onChange={(e) => update("youtube_url", e.target.value)}
              placeholder="https://youtube.com/@glinesha"
              className="h-10 rounded-lg"
            />
          </div>
        </div>
      </div>
    </form>
  );
}