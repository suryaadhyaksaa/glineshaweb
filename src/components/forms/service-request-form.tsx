"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  serviceRequestSchema,
  type ServiceRequestValues,
} from "@/lib/validations/public-forms";
import { submitServiceRequestAction } from "@/app/(public)/actions";

interface ServiceRequestFormProps {
  defaultServiceSlug?: string;
  defaultServiceName?: string;
  availableServices?: { slug: string; name: string }[];
}

export function ServiceRequestForm({
  defaultServiceSlug = "",
  defaultServiceName = "",
  availableServices = [],
}: ServiceRequestFormProps) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ServiceRequestValues>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: {
      serviceSlug: defaultServiceSlug || availableServices[0]?.slug || "",
      serviceName: defaultServiceName || availableServices[0]?.name || "",
      requesterName: "",
      requesterEmail: "",
      organization: "",
      projectBrief: "",
      preferredTimeline: "",
    },
  });

  const onSubmit = (values: ServiceRequestValues) => {
    startTransition(async () => {
      const res = await submitServiceRequestAction(values);
      if (res.success) {
        toast.success("Permintaan Terkirim", { description: res.message });
        reset();
      } else {
        toast.error("Gagal Mengirim", { description: res.message });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {availableServices.length > 0 && !defaultServiceSlug && (
        <div className="space-y-1.5">
          <Label htmlFor="serviceSlug" className="text-xs font-medium">
            Pilih Layanan
          </Label>
          <select
            id="serviceSlug"
            disabled={isPending}
            className="h-11 w-full rounded-xl border border-border bg-[#08090D] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#4B629D]"
            {...register("serviceSlug", {
              onChange: (e) => {
                const chosen = availableServices.find(
                  (s) => s.slug === e.target.value,
                );
                if (chosen) setValue("serviceName", chosen.name);
              },
            })}
          >
            {availableServices.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="requesterName" className="text-xs font-medium">
            Nama Lengkap *
          </Label>
          <Input
            id="requesterName"
            placeholder="Nama Anda"
            disabled={isPending}
            className="h-11 rounded-xl bg-[#08090D]"
            {...register("requesterName")}
          />
          {errors.requesterName && (
            <p className="text-xs text-destructive">
              {errors.requesterName.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="requesterEmail" className="text-xs font-medium">
            Email Aktif *
          </Label>
          <Input
            id="requesterEmail"
            type="email"
            placeholder="email@domain.com"
            disabled={isPending}
            className="h-11 rounded-xl bg-[#08090D]"
            {...register("requesterEmail")}
          />
          {errors.requesterEmail && (
            <p className="text-xs text-destructive">
              {errors.requesterEmail.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="organization" className="text-xs font-medium">
            Instansi / Komunitas (Opsional)
          </Label>
          <Input
            id="organization"
            placeholder="Nama instansi atau individu"
            disabled={isPending}
            className="h-11 rounded-xl bg-[#08090D]"
            {...register("organization")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="preferredTimeline" className="text-xs font-medium">
            Estimasi Waktu (Opsional)
          </Label>
          <Input
            id="preferredTimeline"
            placeholder="Misal: Bulan depan / fleksibel"
            disabled={isPending}
            className="h-11 rounded-xl bg-[#08090D]"
            {...register("preferredTimeline")}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="projectBrief" className="text-xs font-medium">
          Ringkasan Kebutuhan Layanan *
        </Label>
        <Textarea
          id="projectBrief"
          rows={4}
          placeholder="Ceritakan kebutuhan, tujuan, dan informasi relevan terkait layanan yang diajukan..."
          disabled={isPending}
          className="rounded-xl bg-[#08090D]"
          {...register("projectBrief")}
        />
        {errors.projectBrief && (
          <p className="text-xs text-destructive">
            {errors.projectBrief.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="h-11 w-full rounded-full bg-[#263858] text-white hover:bg-[#263858]/90 sm:w-auto sm:px-7"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Mengirim Permintaan...
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Kirim Permintaan Layanan
          </>
        )}
      </Button>
    </form>
  );
}
