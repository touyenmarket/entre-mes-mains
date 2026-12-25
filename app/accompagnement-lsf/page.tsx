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
  FileText,
  Video,
  Upload,
  Shield,
  Ban,
  CheckCircle2,
  Clock,
} from "lucide-react";
import DemandeAccompagnementForm from "./DemandeForm";

export const metadata = {
  title: "Accompagnement administratif LSF (aperçu admin)",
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

export default async function AccompagnementLsfPage() {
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
          public.
        </p>

        <PageImage
          src="/images/lsf-1-mains.jpg"
          alt="Mains en langue des signes, lumière douce"
          priority
        />

        <Badge className="mt-8">Visio · LSF</Badge>
        <h1 className="mt-5 font-serif text-3xl font-medium leading-snug text-cream sm:text-4xl">
          Comprendre vos documents administratifs — en visio, en langue des
          signes
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed text-cream/70">
          Un accompagnement à distance pour décoder un courrier ou un dossier
          administratif, en langue des signes. L’objectif : clarifier ce que le
          document demande et repérer les prochaines étapes possibles — sans
          faire les démarches à votre place.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <FileText className="h-5 w-5 text-bronze" />
            <h2 className="mt-3 font-serif text-lg text-cream">Pour qui</h2>
            <p className="mt-2 text-sm text-cream/65">
              Personnes sourdes ou malentendantes (et, si besoin, un proche) qui
              ont un document ou un dossier à comprendre : CAF, impôts,
              mutuelle, école, administration locale, etc.
            </p>
          </Card>
          <Card className="p-5">
            <Video className="h-5 w-5 text-bronze" />
            <h2 className="mt-3 font-serif text-lg text-cream">En visio</h2>
            <p className="mt-2 text-sm text-cream/65">
              Séance en visioconférence, en langue des signes. Un lien est
              transmis avant le rendez-vous.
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
            "Lecture préalable des documents que vous envoyez avant la séance",
            "Explication en langue des signes de ce que le document indique",
            "Repérage des actions possibles (répondre, contacter, délai, pièce à fournir)",
            "Résumé clair des prochaines étapes, si utile",
          ].map((item) => (
            <li key={item} className="flex gap-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <PageImage
            src="/images/lsf-2-documents-visio.jpg"
            alt="Documents administratifs et visio en langue des signes"
          />
        </div>

        <SectionTitle
          className="mt-14"
          eyebrow="Limites"
          title="Ce qui n’est pas inclus"
        />
        <ul className="mt-6 space-y-3 text-sm text-cream/75">
          {[
            "Ce n’est pas une interprétation professionnelle certifiée (justice, hôpital formalisé, etc.)",
            "Ce n’est pas un conseil juridique ni une représentation auprès d’une administration",
            "Aucune signature ou démarche n’est faite à votre place",
            "Aucun résultat n’est garanti auprès de l’organisme concerné : vous restez responsable de vos décisions",
          ].map((item) => (
            <li key={item} className="flex gap-3">
              <Ban className="mt-0.5 h-4 w-4 shrink-0 text-bronze/80" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p className="mt-6 rounded-xl border border-bronze/20 bg-forest-deep/50 px-4 py-3 text-sm text-cream/65">
          <Shield className="mb-1 inline h-4 w-4 text-bronze" /> La praticienne
          intervient en tant qu’
          <strong className="text-cream">interface de communication</strong>,
          pas en tant qu’interprète diplômée. Les documents sont utilisés
          uniquement pour préparer et réaliser la séance.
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
              <strong className="text-cream">Envoi des documents</strong> — PDF
              ou photos de courriers, avant le rendez-vous, pour permettre une
              lecture préalable.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bronze/20 text-xs font-semibold text-glow">
              2
            </span>
            <span>
              <strong className="text-cream">Préparation</strong> — la
              praticienne lit les pièces et prépare les points à clarifier.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bronze/20 text-xs font-semibold text-glow">
              3
            </span>
            <span>
              <strong className="text-cream">Visio en LSF</strong> — explication
              du document et des options d’action.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bronze/20 text-xs font-semibold text-glow">
              4
            </span>
            <span>
              <strong className="text-cream">Suite</strong> — vous gardez la
              main sur la suite des démarches.
            </span>
          </li>
        </ol>

        <SectionTitle className="mt-14" eyebrow="Tarifs" title="Séances" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <Clock className="h-5 w-5 text-bronze" />
            <p className="mt-3 text-xs uppercase tracking-wide text-cream/45">
              Demi-heure
            </p>
            <p className="mt-1 font-serif text-2xl text-cream">30 €</p>
            <p className="mt-2 text-xs text-cream/55">
              Document court, point précis.
            </p>
          </Card>
          <Card className="border-bronze/40 p-5">
            <Clock className="h-5 w-5 text-bronze" />
            <p className="mt-3 text-xs uppercase tracking-wide text-glow">
              Séance 45–60 min
            </p>
            <p className="mt-1 font-serif text-2xl text-cream">50 €</p>
            <p className="mt-2 text-xs text-cream/55">
              Formule principale : un ou plusieurs documents.
            </p>
          </Card>
          <Card className="p-5">
            <Upload className="h-5 w-5 text-bronze" />
            <p className="mt-3 text-xs uppercase tracking-wide text-cream/45">
              Pack 3 séances
            </p>
            <p className="mt-1 font-serif text-2xl text-cream">135 €</p>
            <p className="mt-2 text-xs text-cream/55">
              Soit 45 € / séance (−10 %).
            </p>
          </Card>
        </div>
        <p className="mt-4 text-xs text-cream/45">
          Tarifs indicatifs, hors prise en charge automatique. Selon votre
          situation, des aides (par ex. PCH / forfait surdité) peuvent exister
          de votre côté — à vérifier auprès de vos organismes.
        </p>

        <div className="mt-12">
          <PageImage
            src="/images/lsf-3-accueil.jpg"
            alt="Geste d’accueil en langue des signes"
          />
        </div>

        <SectionTitle
          className="mt-14"
          eyebrow="Contact"
          title="Demande de rendez-vous (test)"
        />
        <p className="mt-3 text-sm text-cream/65">
          Pendant la phase de test, envoyez une demande avec vos documents. À
          l’envoi, une pré-classification gratuite est tentée sur votre appareil
          (texte PDF ou OCR image) pour orienter la praticienne — elle peut se
          tromper et le document sera toujours relu. La praticienne vous
          recontacte ensuite pour confirmer un créneau.
        </p>
        <div className="mt-6">
          <DemandeAccompagnementForm />
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href="/complements-alimentaires" variant="ghost">
            Aperçu compléments
          </ButtonLink>
          <ButtonLink href="/admin/agenda" variant="ghost">
            ← Agenda
          </ButtonLink>
          <ButtonLink href="/mes-rendez-vous" variant="ghost">
            Espace
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
