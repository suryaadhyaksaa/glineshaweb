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
  contactMessageSchema,
  type ContactMessageValues,
} from "@/lib/validations/public-forms";
import { submitContactMessageAction } from "@/app/(public)/actions";

export function ContactForm() {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactMessageValues>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: {
      senderName: "",
      senderEmail: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = (values: ContactMessageValues) => {
    startTransition(async () => {
      const res = await submitContactMessageAction(values);
      if (res.success) {
        toast.success("Pesan Terkirim", { description: res.message });
        reset();
      } else {
        toast.error("Gagal Mengirim", { description: res.message });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="senderName" className="text-xs font-medium">
            Nama Lengkap *
          </Label>
          <Input
            id="senderName"
            placeholder="Nama Anda"
            disabled={isPending}
            className="h-11 rounded-xl bg-[#08090D]"
            {...register("senderName")}
          />
          {errors.senderName && (
            <p className="text-xs text-destructive">
              {errors.senderName.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="senderEmail" className="text-xs font-medium">
            Email *
          </Label>
          <Input
            id="senderEmail"
            type="email"
            placeholder="nama@email.com"
            disabled={isPending}
            className="h-11 rounded-xl bg-[#08090D]"
            {...register("senderEmail")}
          />
          {errors.senderEmail && (
            <p className="text-xs text-destructive">
              {errors.senderEmail.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="subject" className="text-xs font-medium">
          Subjek Pesan *
        </Label>
        <Input
          id="subject"
          placeholder="Topik pesan Anda"
          disabled={isPending}
          className="h-11 rounded-xl bg-[#08090D]"
          {...register("subject")}
        />
        {errors.subject && (
          <p className="text-xs text-destructive">{errors.subject.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message" className="text-xs font-medium">
          Pesan *
        </Label>
        <Textarea
          id="message"
          rows={5}
          placeholder="Tuliskan pesan, pertanyaan, atau rencana kolaborasi Anda..."
          disabled={isPending}
          className="rounded-xl bg-[#08090D]"
          {...register("message")}
        />
        {errors.message && (
          <p className="text-xs text-destructive">{errors.message.message}</p>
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
            Mengirim...
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Kirim Pesan
          </>
        )}
      </Button>
    </form>
  );
}
