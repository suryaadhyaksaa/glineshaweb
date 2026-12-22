"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction, type LoginActionState } from "@/app/(auth)/login/actions";

interface LoginFormProps {
  redirectTo?: string;
  initialError?: string;
}

const INITIAL_STATE: LoginActionState = {};

export function LoginForm({ redirectTo, initialError }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginAction, INITIAL_STATE);
  const errorMessage = state.error ?? initialError;

  return (
    <form action={formAction} className="space-y-4">
      {redirectTo && <input type="hidden" name="redirectTo" value={redirectTo} />}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-xs font-semibold text-[#F4F6FA]">
          Email Anggota
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="nama@glinesha.org"
          className="h-11 rounded-lg border-[#29354B] bg-[#08090D] text-sm focus-visible:border-[#3F5281] focus-visible:ring-[#4B629D]/20"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-xs font-semibold text-[#F4F6FA]">
          Kata Sandi
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Masukkan kata sandi"
          className="h-11 rounded-lg border-[#29354B] bg-[#08090D] text-sm focus-visible:border-[#3F5281] focus-visible:ring-[#4B629D]/20"
        />
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="mt-2 h-11 w-full rounded-lg bg-[#263858] text-sm font-medium text-white hover:bg-[#3F5281]"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Memverifikasi...
          </>
        ) : (
          <>
            <LogIn className="mr-2 h-4 w-4" />
            Masuk ke Portal
          </>
        )}
      </Button>
    </form>
  );
}