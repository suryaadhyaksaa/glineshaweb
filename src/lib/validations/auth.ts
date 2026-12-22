import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format alamat email tidak valid."),
  password: z.string().min(6, "Kata sandi minimal terdiri dari 6 karakter."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
