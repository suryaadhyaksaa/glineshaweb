import { Suspense } from "react";
import { PublicNavbar } from "@/components/public/navbar";
import { PublicFooter } from "@/components/public/footer";
import { PageTransition } from "@/components/animations/motion-primitives";
import { BrandBackground } from "@/components/animations/brand-background";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <BrandBackground variant="global" />
      <Suspense fallback={<div className="h-16 border-b border-[#29354B] bg-[#151D2C]" />}>
        <PublicNavbar />
      </Suspense>
      <main className="relative z-10 flex-1">
        <Suspense fallback={<div className="min-h-[60vh]" />}><PageTransition>{children}</PageTransition></Suspense>
      </main>
      <div className="relative z-10">
        <Suspense fallback={<div className="h-48 bg-[#263858]" />}><PublicFooter /></Suspense>
      </div>
    </div>
  );
}