import { redirect } from "next/navigation";
import Image from "next/image";
import {
  Container,
  Badge,
  ButtonLink,
  HaloStrong,
  Card,
  SectionTitle,
} from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import {
  Leaf,
  Video,
  FileText,
  Shield,
  Ban,
  CheckCircle2,
  Clock,
  ListChecks,
} from "lucide-react";
import DemandeComplementsForm from "./DemandeForm";

export const metadata = {
  title: "Compléments alimentaires (aperçu admin)",
  robots: { index: false, follow: false },
};

function PageImage({
  src,
  alt,
  priority = false,
}: {
  src: string;
  alt: string;
  priority?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-bronze/20">
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={560}
        className="h-48 w-full object-cover object-center sm:h-56"
        priority={priority}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/50 to-transparent" />
    </div>
  );
}

export default async function ComplementsPage() {
  const gate = await requireAdmin();
  if (!gate.ok) {
    if (!gate.user) redirect("/connexion");
    redirect("/mes-rendez-vous");
  }

  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <HaloStrong className="left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2" />
      <Container className="relative max-w-3xl">
        <p className="mb-4 rounded-xl border border-bronze/30 bg-bronze/10 px-4 py-2 text-xs text-glow">
          Aperçu réservé à l’administration — page non listée dans le menu
          public. Destinée à présenter l’offre à la praticienne.
        </p>

        <PageImage
          src="/images/complements-1-herbes.jpg"
          alt="Herbes et compléments naturels sur table en bois"
          priority
        />

        <Badge className="mt-8">Visio · Conseil</Badge>
        <h1 className="mt-5 font-serif text-3xl font-medium leading-snug text-cream sm:text-4xl">
          Faire le point sur vos compléments alimentaires — en visio
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed text-cream/70">
          Un temps d’écoute pour comprendre votre situation, ce que vous
          prenez déjà, et ce qui pourrait être pertinent — ou inutile.{" "}
          <strong className="font-medium text-cream">
            Aucun produit n’est vendu
          </strong>{" "}
          sur ce site : vous gardez le choix d’acheter (ou non) en pharmacie
          ou ailleurs.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <Leaf className="h-5 w-5 text-bronze" />
            <h2 className="mt-3 font-serif text-lg text-cream">Pour qui</h2>
            <p className="mt-2 text-sm text-cream/65">
              Personnes qui se posent des questions sur les compléments
              (fatigue, sommeil, digestion, cycles, stress…), qui en prennent
              déjà, ou qui hésitent à en commencer.
            </p>
          </Card>
          <Card className="p-5">
            <Video className="h-5 w-5 text-bronze" />
            <h2 className="mt-3 font-serif text-lg text-cream">En visio</h2>
            <p className="mt-2 text-sm text-cream/65">
              Échange à distance, dans le calme. Un lien de visioconférence
              est transmis avant le rendez-vous.
            </p>
          </Card>
        </div>

        <SectionTitle
          className="mt-14"
          eyebrow="Périmètre"
          title="Ce qui est inclus"
        />
        <ul className="mt-6 space-y-3 text-sm text-cream/75">
          {[
            "Écoute de votre contexte, de vos sensations et de vos objectifs",
            "Reprise de la liste de ce que vous prenez déjà (si vous l’apportez)",
            "Repérage de pistes adaptées — familles de compléments, pas une marque imposée",
            "Ce qu’il vaut mieux éviter de cumuler, dans la mesure de ce qui est partagé",
            "Une fiche simple après la séance (priorités, pistes, points de vigilance)",
          ].map((item) => (
            <li key={item} className="flex gap-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <PageImage
            src="/images/complements-2-conseil.jpg"
            alt="Échange de conseil autour d’un carnet"
          />
        </div>

        <SectionTitle
          className="mt-14"
          eyebrow="Limites"
          title="Ce qui n’est pas inclus"
        />
        <ul className="mt-6 space-y-3 text-sm text-cream/75">
          {[
            "Ce n’est pas un diagnostic médical ni une prescription",
            "Ce n’est pas un traitement de maladie",
            "Aucun produit n’est vendu ni livré par la praticienne via ce site",
            "En cas de pathologie, de grossesse, d’allaitement ou de médicaments en cours : l’avis de votre médecin ou pharmacien reste prioritaire",
          ].map((item) => (
            <li key={item} className="flex gap-3">
              <Ban className="mt-0.5 h-4 w-4 shrink-0 text-bronze/80" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p className="mt-6 rounded-xl border border-bronze/20 bg-forest-deep/50 px-4 py-3 text-sm text-cream/65">
          <Shield className="mb-1 inline h-4 w-4 text-bronze" /> La praticienne
          intervient dans un cadre de{" "}
          <strong className="text-cream">conseil en hygiène de vie</strong>{" "}
          (expérience de conseil en pharmacie + approche naturopathique). Elle
          ne se substitue pas à un médecin, un pharmacien ou un diététicien.
        </p>

        <SectionTitle
          className="mt-14"
          eyebrow="Déroulement"
          title="Comment ça se passe"
        />
        <ol className="mt-6 space-y-4 text-sm text-cream/75">
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bronze/20 text-xs font-semibold text-glow">
              1
            </span>
            <span>
              <strong className="text-cream">Avant</strong> — si possible,
              listez ce que vous prenez déjà (noms ou photos des boîtes).
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bronze/20 text-xs font-semibold text-glow">
              2
            </span>
            <span>
              <strong className="text-cream">Pendant</strong> — échange en
              visio : votre situation, vos priorités, les pistes utiles.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bronze/20 text-xs font-semibold text-glow">
              3
            </span>
            <span>
              <strong className="text-cream">Après</strong> — une fiche écrite
              avec les points retenus, pour que vous puissiez en parler à votre
              pharmacien ou médecin si besoin.
            </span>
          </li>
        </ol>

        <SectionTitle className="mt-14" eyebrow="Tarifs" title="Séances" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <Clock className="h-5 w-5 text-bronze" />
            <p className="mt-3 text-xs uppercase tracking-wide text-cream/45">
              Point ciblé
            </p>
            <p className="mt-1 font-serif text-2xl text-cream">40 €</p>
            <p className="mt-2 text-xs text-cream/55">30 min · une question précise</p>
          </Card>
          <Card className="border-bronze/40 p-5">
            <ListChecks className="h-5 w-5 text-bronze" />
            <p className="mt-3 text-xs uppercase tracking-wide text-glow">
              Bilan compléments
            </p>
            <p className="mt-1 font-serif text-2xl text-cream">60 €</p>
            <p className="mt-2 text-xs text-cream/55">
              45–60 min · fiche écrite incluse
            </p>
          </Card>
          <Card className="p-5">
            <FileText className="h-5 w-5 text-bronze" />
            <p className="mt-3 text-xs uppercase tracking-wide text-cream/45">
              Suivi
            </p>
            <p className="mt-1 font-serif text-2xl text-cream">45 €</p>
            <p className="mt-2 text-xs text-cream/55">30 min · après 4 à 6 semaines</p>
          </Card>
        </div>
        <p className="mt-4 text-xs text-cream/45">
          Aucune vente de compléments sur le site. Facture possible pour
          mutuelle selon votre contrat « médecines douces ».
        </p>

        <div className="mt-12">
          <PageImage
            src="/images/complements-3-calme.jpg"
            alt="Moment calme avec tisane et compléments naturels"
          />
        </div>

        <SectionTitle
          className="mt-14"
          eyebrow="Contact"
          title="Demande de rendez-vous (test)"
        />
        <p className="mt-3 text-sm text-cream/65">
          Pendant la phase de test, envoyez une demande. La praticienne vous
          recontacte pour confirmer un créneau. Le calendrier de réservation
          pourra être branché ensuite.
        </p>
        <div className="mt-6">
          <DemandeComplementsForm />
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href="/accompagnement-lsf" variant="ghost">
            Aperçu LSF
          </ButtonLink>
          <ButtonLink href="/admin/agenda" variant="ghost">
            Agenda
          </ButtonLink>
          <ButtonLink href="/mes-rendez-vous" variant="ghost">
            Espace
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
