import { PageHeader } from "@/components/public/page-header";
import { CmsEmptyBanner } from "@/components/public/cms-empty-banner";
import { MembersGrid } from "@/components/public/members-grid";
import { getPublicMembers } from "@/services/content.service";

export const metadata = {
  title: "Anggota",
};

export default async function MembersPage() {
  const members = await getPublicMembers();

  return (
    <>
      <PageHeader
        eyebrow="Tim Inti Komunitas"
        title="9 Anggota Glinesha"
        description="Mengenal 9 anggota aktif Glinesha beserta peran dan bidang keahlian masing-masing. Klik kartu anggota untuk melihat profil ringkas."
        breadcrumbCurrent="Anggota"
      />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <CmsEmptyBanner message="Daftar ini menampilkan 9 slot anggota sesuai kapasitas sistem rotasi Glinesha. Data asli dikelola melalui Admin → Members dan tidak pernah menampilkan email pribadi, nomor telepon, atau informasi sensitif." />
          <MembersGrid members={members} />
        </div>
      </section>
    </>
  );
}
