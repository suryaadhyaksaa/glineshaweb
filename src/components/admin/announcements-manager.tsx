"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Edit3,
  Loader2,
  Megaphone,
  Pin,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  deleteAnnouncementAction,
  saveAnnouncementAction,
  toggleAnnouncementPinAction,
} from "@/app/admin/announcements/actions";

export type AnnouncementCategory = "general" | "meeting" | "urgent" | "event";

export interface AnnouncementItemView {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  isPinned: boolean;
  isPublished: boolean;
  publishedAt: string;
  authorName: string;
}

interface AnnouncementsManagerProps {
  items: AnnouncementItemView[];
  isAdmin: boolean;
}

const CATEGORY_STYLE: Record<
  AnnouncementCategory,
  { label: string; className: string }
> = {
  general: { label: "Umum", className: "bg-[#263858] text-[#F4F6FA]" },
  meeting: { label: "Rapat", className: "bg-[#3F5281] text-white" },
  urgent: { label: "Penting", className: "bg-red-100 text-red-700" },
  event: { label: "Kegiatan", className: "bg-emerald-100 text-emerald-800" },
};

export function AnnouncementsManager({
  items,
  isAdmin,
}: AnnouncementsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<AnnouncementCategory>("general");
  const [isPinned, setIsPinned] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const openCreate = () => {
    setEditId(undefined);
    setTitle("");
    setContent("");
    setCategory("general");
    setIsPinned(false);
    setIsPublished(true);
    setIsDialogOpen(true);
  };

  const openEdit = (item: AnnouncementItemView) => {
    setEditId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setCategory(item.category);
    setIsPinned(item.isPinned);
    setIsPublished(item.isPublished);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveAnnouncementAction({
        id: editId,
        title,
        content,
        category,
        isPinned,
        isPublished,
      });

      if (res.success) {
        toast.success("Pengumuman Disimpan", { description: res.message });
        setIsDialogOpen(false);
        router.refresh();
      } else {
        toast.error("Gagal Menyimpan", { description: res.message });
      }
    });
  };

  const handleTogglePin = (item: AnnouncementItemView) => {
    startTransition(async () => {
      const res = await toggleAnnouncementPinAction({
        id: item.id,
        isPinned: !item.isPinned,
      });
      if (res.success) {
        toast.success("Status Pin Diperbarui", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Memperbarui", { description: res.message });
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Hapus pengumuman ini?")) return;
    startTransition(async () => {
      const res = await deleteAnnouncementAction(id);
      if (res.success) {
        toast.success("Pengumuman Dihapus", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Menghapus", { description: res.message });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Pengumuman Internal
          </h1>
          <p className="mt-1 text-sm text-[#B8BEC9]">
            Informasi resmi, pengingat rapat, dan pembaruan penting khusus
            anggota GLINESHA.
          </p>
        </div>

        {isAdmin && (
          <Button
            onClick={openCreate}
            className="h-10 rounded-lg bg-[#263858] px-4 text-sm text-white hover:bg-[#3F5281]"
          >
            <Plus className="mr-2 h-4 w-4" />
            Buat Pengumuman
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center">
          <Megaphone className="mx-auto h-9 w-9 text-[#A8B0BE]" />
          <p className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
            Belum Ada Pengumuman Internal
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Pengumuman dari pengurus akan muncul di halaman ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const cat = CATEGORY_STYLE[item.category] ?? CATEGORY_STYLE.general;
            return (
              <article
                key={item.id}
                className={`rounded-2xl border bg-[#151D2C] p-5 sm:p-6 ${
                  item.isPinned ? "border-[#3F5281]" : "border-[#29354B]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={`rounded-md text-[11px] ${cat.className}`}>
                        {cat.label}
                      </Badge>
                      {item.isPinned && (
                        <Badge className="rounded-md bg-[#263858] text-[11px] text-white">
                          <Pin className="mr-1 h-3 w-3" />
                          Disematkan
                        </Badge>
                      )}
                      {!item.isPublished && (
                        <Badge className="rounded-md bg-amber-100 text-[11px] text-amber-800">
                          Draft
                        </Badge>
                      )}
                    </div>
                    <h2 className="mt-2 font-heading text-lg font-bold text-[#F4F6FA]">
                      {item.title}
                    </h2>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleTogglePin(item)}
                        title={item.isPinned ? "Lepas pin" : "Sematkan di atas"}
                        className="h-8 rounded-lg border-[#29354B] px-2.5 text-xs"
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isPending}
                        onClick={() => openEdit(item)}
                        className="h-8 rounded-lg border-[#29354B] px-2.5 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleDelete(item.id)}
                        className="h-8 px-2 text-[#B8BEC9] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#F4F6FA]">
                  {item.content}
                </p>

                <p className="mt-4 border-t border-[#29354B] pt-3 text-[11px] text-[#B8BEC9]">
                  Dipublikasikan oleh{" "}
                  <strong className="text-[#F4F6FA]">{item.authorName}</strong> •{" "}
                  {item.publishedAt.slice(0, 10)}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {isAdmin && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="rounded-2xl border-[#29354B] bg-[#151D2C] sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading text-lg text-[#F4F6FA]">
                {editId ? "Edit Pengumuman" : "Buat Pengumuman Baru"}
              </DialogTitle>
              <DialogDescription className="text-xs text-[#B8BEC9]">
                Pengumuman yang diterbitkan langsung tampil di Member Portal.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="a-title" className="text-xs">
                  Judul Pengumuman *
                </Label>
                <Input
                  id="a-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Misal: Perubahan Jadwal Rapat Rutin Bulan Ini"
                  className="h-10 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="a-category" className="text-xs">
                  Kategori
                </Label>
                <select
                  id="a-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as AnnouncementCategory)
                  }
                  className="h-10 w-full rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm"
                >
                  <option value="general">Umum</option>
                  <option value="meeting">Rapat</option>
                  <option value="urgent">Penting / Mendesak</option>
                  <option value="event">Kegiatan</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="a-content" className="text-xs">
                  Isi Pengumuman *
                </Label>
                <Textarea
                  id="a-content"
                  required
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tuliskan isi pengumuman secara lengkap..."
                  className="rounded-lg"
                />
              </div>

              <div className="flex flex-wrap gap-5 rounded-xl bg-[#08090D] p-3 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#F4F6FA]">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="h-4 w-4 accent-[#3F5281]"
                  />
                  Sematkan di bagian atas
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#F4F6FA]">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="h-4 w-4 accent-[#3F5281]"
                  />
                  Langsung terbitkan ke anggota
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="rounded-lg"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="rounded-lg bg-[#263858] text-white hover:bg-[#3F5281]"
                >
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Simpan Pengumuman
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}