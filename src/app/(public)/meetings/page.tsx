import { PageHeader } from "@/components/public/page-header";
import { PublicMeetingsView } from "@/components/public/public-meetings-view";
import { getPublicMeetings } from "@/services/content.service";

export const metadata = {
  title: "Jadwal Rapat Publik",
};

export default async function PublicMeetingsPage() {
  const meetings = await getPublicMeetings();

  return (
    <>
      <PageHeader
        eyebrow="Transparansi Jadwal"
        title="Jadwal Rapat Glinesha"
        description="Informasi jadwal rapat yang dipublikasikan beserta Penanggung Jawab Rapat (PJR) dan Penanggung Jawab Notulensi."
        breadcrumbCurrent="Jadwal Rapat"
      />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <PublicMeetingsView meetings={meetings} />
        </div>
      </section>
    </>
  );
}
