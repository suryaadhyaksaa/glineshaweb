"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Edit3,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Plus,
  Search,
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
  deleteCmsItemAction,
  saveCmsItemAction,
  toggleCmsPublishAction,
  type CmsTableName,
} from "@/app/admin/cms-actions";

export interface CmsFieldConfig {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "date" | "url" | "select" | "checkbox";
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  defaultValue?: string | number | boolean;
}

export interface CmsRecord {
  id: string;
  [key: string]: unknown;
}

interface CmsCollectionManagerProps {
  table: CmsTableName;
  pageTitle: string;
  pageSubtitle: string;
  addButtonLabel: string;
  titleKey: string;
  subtitleKey?: string;
  badgeKey?: string;
  metaKey?: string;
  imageKey?: string;
  fields: CmsFieldConfig[];
  items: CmsRecord[];
}

export function CmsCollectionManager({
  table,
  pageTitle,
  pageSubtitle,
  addButtonLabel,
  titleKey,
  subtitleKey,
  badgeKey,
  metaKey,
  imageKey,
  fields,
  items,
}: CmsCollectionManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [publishFilter, setPublishFilter] = useState<"all" | "published" | "draft">("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [formValues, setFormValues] = useState<
    Record<string, string | number | boolean>
  >({});

  const buildDefaults = () => {
    const defaults: Record<string, string | number | boolean> = {};
    for (const f of fields) {
      if (f.defaultValue !== undefined) {
        defaults[f.name] = f.defaultValue;
      } else if (f.type === "checkbox") {
        defaults[f.name] = true;
      } else if (f.type === "number") {
        defaults[f.name] = 0;
      } else if (f.type === "select" && f.options?.[0]) {
        defaults[f.name] = f.options[0].value;
      } else {
        defaults[f.name] = "";
      }
    }
    return defaults;
  };

  const openCreate = () => {
    setEditId(undefined);
    setFormValues(buildDefaults());
    setIsDialogOpen(true);
  };

  const openEdit = (item: CmsRecord) => {
    setEditId(item.id);
    const next: Record<string, string | number | boolean> = {};
    for (const f of fields) {
      const val = item[f.name];
      if (f.type === "checkbox") {
        next[f.name] = Boolean(val);
      } else if (f.type === "number") {
        next[f.name] = typeof val === "number" ? val : Number(val ?? 0);
      } else {
        next[f.name] = val === null || val === undefined ? "" : String(val);
      }
    }
    setFormValues(next);
    setIsDialogOpen(true);
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const isPub = Boolean(item.is_published ?? true);
      if (publishFilter === "published" && !isPub) return false;
      if (publishFilter === "draft" && isPub) return false;
      if (!q) return true;
      const haystack = [
        item[titleKey],
        subtitleKey ? item[subtitleKey] : "",
        badgeKey ? item[badgeKey] : "",
        metaKey ? item[metaKey] : "",
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, search, publishFilter, titleKey, subtitleKey, badgeKey, metaKey]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveCmsItemAction({
        table,
        id: editId,
        values: formValues,
      });

      if (res.success) {
        toast.success("Berhasil Disimpan", { description: res.message });
        setIsDialogOpen(false);
        router.refresh();
      } else {
        toast.error("Gagal Menyimpan", { description: res.message });
      }
    });
  };

  const handleTogglePublish = (item: CmsRecord) => {
    const nextState = !Boolean(item.is_published);
    startTransition(async () => {
      const res = await toggleCmsPublishAction({
        table,
        id: item.id,
        isPublished: nextState,
      });
      if (res.success) {
        toast.success("Status Diperbarui", { description: res.message });
        router.refresh();
      } else {
        toast.error("Gagal Memperbarui", { description: res.message });
      }
    });
  };

  const handleDelete = (item: CmsRecord) => {
    const label = String(item[titleKey] ?? "item ini");
    if (!window.confirm(`Hapus "${label}" secara permanen?`)) return;
    startTransition(async () => {
      const res = await deleteCmsItemAction({ table, id: item.id });
      if (res.success) {
        toast.success("Berhasil Dihapus", { description: res.message });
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
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#B8BEC9]">{pageSubtitle}</p>
        </div>

        <Button
          onClick={openCreate}
          className="h-10 rounded-lg bg-[#263858] px-4 text-sm text-white hover:bg-[#3F5281]"
        >
          <Plus className="mr-2 h-4 w-4" />
          {addButtonLabel}
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#29354B] bg-[#151D2C] p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B8BEC9]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari konten..."
            className="h-9 rounded-lg pl-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(["all", "published", "draft"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setPublishFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                publishFilter === st
                  ? "bg-[#263858] text-white"
                  : "bg-[#08090D] text-[#B8BEC9] hover:text-[#F4F6FA]"
              }`}
            >
              {st === "all"
                ? `Semua (${items.length})`
                : st === "published"
                ? "Terbit"
                : "Draft"}
            </button>
          ))}
        </div>
      </div>

      {/* Content List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center">
          <Layers className="mx-auto h-9 w-9 text-[#A8B0BE]" />
          <p className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
            Belum Ada Konten
          </p>
          <p className="mt-1 text-xs text-[#B8BEC9]">
            Klik tombol &ldquo;{addButtonLabel}&rdquo; untuk mulai mengisi data.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredItems.map((item) => {
            const titleText = String(item[titleKey] ?? "Tanpa Judul");
            const subtitleText = subtitleKey ? String(item[subtitleKey] ?? "") : "";
            const badgeText = badgeKey ? String(item[badgeKey] ?? "") : "";
            const metaText = metaKey ? String(item[metaKey] ?? "") : "";
            const imageUrl = imageKey ? String(item[imageKey] ?? "") : "";
            const isPub = Boolean(item.is_published ?? true);

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#29354B] bg-[#151D2C] p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex flex-wrap items-center gap-2">
                      {badgeText && (
                        <Badge className="rounded-md bg-[#263858] text-[11px] text-[#F4F6FA]">
                          {badgeText}
                        </Badge>
                      )}
                      <Badge
                        className={
                          isPub
                            ? "rounded-md bg-emerald-100 text-[11px] text-emerald-800"
                            : "rounded-md bg-amber-100 text-[11px] text-amber-800"
                        }
                      >
                        {isPub ? "Terbit" : "Draft"}
                      </Badge>
                    </div>

                    {typeof item.sort_order === "number" && (
                      <span className="font-mono text-[11px] text-[#B8BEC9]">
                        Urutan #{item.sort_order}
                      </span>
                    )}
                  </div>

                  {imageUrl && (
                    <div className="overflow-hidden rounded-xl border border-[#29354B] bg-[#08090D]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img loading="lazy" decoding="async"
                        src={imageUrl}
                        alt={titleText}
                        className="h-36 w-full object-cover"
                      />
                    </div>
                  )}

                  <div>
                    <h2 className="font-heading text-base font-bold text-[#F4F6FA]">
                      {titleText}
                    </h2>
                    {metaText && (
                      <p className="mt-0.5 text-xs font-medium text-[#AAB8D5]">
                        {metaText}
                      </p>
                    )}
                    {subtitleText && (
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#B8BEC9]">
                        {subtitleText}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 border-t border-[#29354B] pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(item)}
                    className="h-8 rounded-lg border-[#29354B] px-2.5 text-xs"
                  >
                    {isPub ? (
                      <>
                        <EyeOff className="mr-1.5 h-3.5 w-3.5" />
                        Jadikan Draft
                      </>
                    ) : (
                      <>
                        <Eye className="mr-1.5 h-3.5 w-3.5" />
                        Terbitkan
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() => openEdit(item)}
                    className="h-8 rounded-lg border-[#29354B] px-2.5 text-xs"
                  >
                    <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleDelete(item)}
                    className="h-8 px-2 text-[#B8BEC9] hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-h-[88dvh] overflow-y-auto rounded-2xl border-[#29354B] bg-[#151D2C] sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-[#F4F6FA]">
              {editId ? `Edit ${pageTitle}` : addButtonLabel}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#B8BEC9]">
              Perubahan yang diterbitkan langsung disinkronkan ke halaman publik
              GLINESHA.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map((field) => {
              const value = formValues[field.name];

              if (field.type === "checkbox") {
                return (
                  <label
                    key={field.name}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-[#08090D] px-3.5 py-2.5 text-xs font-medium text-[#F4F6FA]"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(value)}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          [field.name]: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#3F5281]"
                    />
                    {field.label}
                  </label>
                );
              }

              return (
                <div key={field.name} className="space-y-1.5">
                  <Label htmlFor={`cms-${field.name}`} className="text-xs">
                    {field.label}
                    {field.required ? " *" : ""}
                  </Label>

                  {field.type === "textarea" ? (
                    <Textarea
                      id={`cms-${field.name}`}
                      rows={4}
                      required={field.required}
                      value={String(value ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          [field.name]: e.target.value,
                        }))
                      }
                      className="rounded-lg text-sm"
                    />
                  ) : field.type === "select" ? (
                    <select
                      id={`cms-${field.name}`}
                      required={field.required}
                      value={String(value ?? "")}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          [field.name]: e.target.value,
                        }))
                      }
                      className="h-10 w-full rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm"
                    >
                      {(field.options ?? []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      id={`cms-${field.name}`}
                      type={field.type}
                      required={field.required}
                      value={String(value ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          [field.name]:
                            field.type === "number"
                              ? Number(e.target.value)
                              : e.target.value,
                        }))
                      }
                      className="h-10 rounded-lg text-sm"
                    />
                  )}
                </div>
              );
            })}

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
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}