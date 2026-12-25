import Link from "next/link";
import { Container, Badge, HaloStrong } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import RappelForm from "./RappelForm";
import type { Prestation } from "@/lib/supabase/types";

export const metadata = { title: "Demande de rappel" };

export default async function RappelPage({
  searchParams,
}: {
  searchParams: Promise<{ prestation?: string }>;
}) {
  const { prestation: preselectedSlug } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("prestations")
    .select("id, label, slug")
    .eq("actif", true)
    .order("position");

  const prestations = (data || []) as Pick<Prestation, "id" | "label" | "slug">[];

  return (
    <section className="relative py-16 sm:py-24">
      <HaloStrong className="left-1/2 top-0 h-[360px] w-[640px] -translate-x-1/2" />
      <Container className="relative max-w-2xl">
        <Badge>Contact</Badge>
        <h1 className="mt-5 font-serif text-4xl font-medium text-cream">
          Demande de rappel
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-cream/65">
          Indiquez la prestation qui vous intéresse et vos coordonnées. Katia
          vous rappelle pour convenir d’un créneau ou répondre à vos questions.
        </p>
        <p className="mt-2 text-sm text-cream/50">
          Vous préférez réserver en ligne ?{" "}
          <Link href="/reserver" className="text-glow hover:underline">
            Voir les créneaux disponibles
          </Link>
        </p>

        <div className="mt-10">
          <RappelForm
            prestations={prestations}
            preselectedSlug={preselectedSlug}
          />
        </div>
      </Container>
    </section>
  );
}
