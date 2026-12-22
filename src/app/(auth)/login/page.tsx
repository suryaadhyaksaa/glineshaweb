import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/forms/login-form";
import { BrandLogo } from "@/components/public/brand-logo";
import { BrandBackground } from "@/components/animations/brand-background";
import { SITE_CONFIG } from "@/lib/config/site";

export const metadata = {
  title: "Masuk Portal Internal",
};

const ERROR_MESSAGES: Record<string, string> = {
  inactive: "Akun Anda berstatus nonaktif. Hubungi Super Admin Glinesha.",
  auth_callback_failed: "Tautan verifikasi tidak valid atau sudah kedaluwarsa.",
};

async function LoginFormWithParams({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const redirectTo =
    typeof resolvedSearchParams.redirectTo === "string"
      ? resolvedSearchParams.redirectTo
      : undefined;
  const errorKey =
    typeof resolvedSearchParams.error === "string"
      ? resolvedSearchParams.error
      : undefined;

  return (
    <LoginForm
      redirectTo={redirectTo}
      initialError={errorKey ? ERROR_MESSAGES[errorKey] : undefined}
    />
  );
}

function LoginFormFallback() {
  return (
    <div className="space-y-4">
      <div className="h-11 w-full animate-pulse rounded-lg bg-[#08090D]" />
      <div className="h-11 w-full animate-pulse rounded-lg bg-[#08090D]" />
      <div className="h-11 w-full animate-pulse rounded-lg bg-[#DDE3EE]" />
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#08090D] px-4 py-12 sm:px-6 lg:px-8">
      <BrandBackground variant="auth" />

      <div className="relative z-10 mx-auto w-full max-w-md">
        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-[#B8BEC9] transition-colors hover:text-[#F4F6FA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda {SITE_CONFIG.brandName}
        </Link>

        <div className="rounded-2xl border border-[#29354B] bg-[#151D2C]/96 p-7 shadow-[0_24px_56px_rgba(11,14,20,0.08)] backdrop-blur-md sm:p-9">
          <div className="mb-7">
            <BrandLogo size="lg" subtitle="Portal Internal" />

            <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
              Portal Anggota & Admin
            </h1>
            <p className="mt-1.5 text-sm text-[#B8BEC9]">
              Masuk untuk mengakses jadwal rapat, rotasi tanggung jawab, dan
              notulensi internal.
            </p>
          </div>

          <Suspense fallback={<LoginFormFallback />}>
            <LoginFormWithParams searchParams={searchParams} />
          </Suspense>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#29354B] bg-[#08090D] p-3.5 text-xs text-[#B8BEC9]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#AAB8D5]" />
            <p className="leading-relaxed">
              Pendaftaran akun tidak dibuka untuk publik. Akun anggota hanya
              dibuat atau diundang secara resmi oleh Super Admin Glinesha.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}