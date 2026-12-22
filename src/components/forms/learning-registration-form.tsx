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
  learningRegistrationSchema,
  type LearningRegistrationValues,
} from "@/lib/validations/public-forms";
import { submitLearningRegistrationAction } from "@/app/(public)/actions";

export function LearningRegistrationForm({
  programSlug,
  programTitle,
}: {
  programSlug: string;
  programTitle: string;
}) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LearningRegistrationValues>({
    resolver: zodResolver(learningRegistrationSchema),
    defaultValues: {
      programSlug,
      programTitle,
      participantName: "",
      participantEmail: "",
      affiliation: "",
      motivation: "",
    },
  });

  const onSubmit = (values: LearningRegistrationValues) => {
    startTransition(async () => {
      const res = await submitLearningRegistrationAction(values);
      if (res.success) {
        toast.success("Pendaftaran Diterima", { description: res.message });
        reset();
      } else {
        toast.error("Gagal Mendaftar", { description: res.message });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="participantName" className="text-xs font-medium">
            Nama Peserta *
          </Label>
          <Input
            id="participantName"
            placeholder="Nama lengkap Anda"
            disabled={isPending}
            className="h-11 rounded-xl bg-[#08090D]"
            {...register("participantName")}
          />
          {errors.participantName && (
            <p className="text-xs text-destructive">
              {errors.participantName.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="participantEmail" className="text-xs font-medium">
            Email Peserta *
          </Label>
          <Input
            id="participantEmail"
            type="email"
            placeholder="peserta@email.com"
            disabled={isPending}
            className="h-11 rounded-xl bg-[#08090D]"
            {...register("participantEmail")}
          />
          {errors.participantEmail && (
            <p className="text-xs text-destructive">
              {errors.participantEmail.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="affiliation" className="text-xs font-medium">
          Asal Instansi / Komunitas (Opsional)
        </Label>
        <Input
          id="affiliation"
          placeholder="Sekolah, kampus, komunitas, atau umum"
          disabled={isPending}
          className="h-11 rounded-xl bg-[#08090D]"
          {...register("affiliation")}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="motivation" className="text-xs font-medium">
          Tujuan Mengikuti Program *
        </Label>
        <Textarea
          id="motivation"
          rows={3}
          placeholder="Apa yang ingin Anda pelajari dari program ini?"
          disabled={isPending}
          className="rounded-xl bg-[#08090D]"
          {...register("motivation")}
        />
        {errors.motivation && (
          <p className="text-xs text-destructive">
            {errors.motivation.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="h-11 rounded-full bg-[#263858] px-7 text-white hover:bg-[#263858]/90"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Memproses...
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Daftar Program
          </>
        )}
      </Button>
    </form>
  );
}
