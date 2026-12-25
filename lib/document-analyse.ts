/**
 * Analyse gratuite, sans quota : extraction de indices + classification
 * par mots-clés (français). Taux d’erreur accepté — aide au tri uniquement.
 */

export type CategorieDocument =
  | "caf"
  | "impots"
  | "sante"
  | "ecole"
  | "mutuelle"
  | "relance"
  | "emploi"
  | "logement"
  | "autre";

export type AnalyseDocument = {
  fichier: string;
  categorie: CategorieDocument;
  libelle: string;
  confiance: "haute" | "moyenne" | "faible";
  indices: string[];
  extrait: string;
  ocr: boolean;
  erreur?: string;
};

const REGLES: {
  categorie: CategorieDocument;
  libelle: string;
  mots: string[];
  poids: number;
}[] = [
  {
    categorie: "caf",
    libelle: "CAF / allocations",
    poids: 3,
    mots: [
      "caf",
      "caisse d'allocations",
      "allocations familiales",
      "rsa",
      "prime d'activité",
      "apl",
      "als",
      "allocation",
      "quotient familial",
      "trop-perçu",
      "trop percu",
      "attestation de paiement",
      "revenu de solidarite active",
      "revenu de solidarité active",
      "complement familial",
      "complément familial",
      "caf.fr",
    ],
  },
  {
    categorie: "impots",
    libelle: "Impôts / DGFiP",
    poids: 3,
    mots: [
      "dgfip",
      "impôts",
      "impots",
      "avis d'imposition",
      "avis de situation",
      "direction générale des finances",
      "numéro fiscal",
      "taxe d'habitation",
      "taxe foncière",
      "crédit d'impôt",
      "déclaration de revenus",
    ],
  },
  {
    categorie: "sante",
    libelle: "Santé / CPAM / Ameli",
    poids: 3,
    mots: [
      "cpam",
      "ameli",
      "sécurité sociale",
      "securite sociale",
      "carte vitale",
      "assurance maladie",
      "feuille de soins",
      "remboursement",
      "médecin traitant",
      "attestation de droits",
    ],
  },
  {
    categorie: "mutuelle",
    libelle: "Mutuelle / assurance",
    poids: 2,
    mots: [
      "mutuelle",
      "complémentaire santé",
      "complementaire sante",
      "contrat santé",
      "ticketing",
      "tiers payant",
      "garanties",
    ],
  },
  {
    categorie: "ecole",
    libelle: "École / éducation",
    poids: 2,
    mots: [
      "éducation nationale",
      "education nationale",
      "établissement scolaire",
      "cantine",
      "collège",
      "college",
      "lycée",
      "lycee",
      "inscription scolaire",
      "directeur d'école",
      "vie scolaire",
    ],
  },
  {
    categorie: "emploi",
    libelle: "Emploi / France Travail",
    poids: 2,
    mots: [
      "france travail",
      "pôle emploi",
      "pole emploi",
      "allocation chômage",
      "are ",
      "demandeur d'emploi",
      "attestation employeur",
    ],
  },
  {
    categorie: "logement",
    libelle: "Logement / bail",
    poids: 2,
    mots: [
      "bail",
      "loyer",
      "propriétaire",
      "proprietaire",
      "locataire",
      "préavis",
      "preavis",
      "charges locatives",
      "quittance",
    ],
  },
  {
    categorie: "relance",
    libelle: "Relance / paiement / mise en demeure",
    poids: 2,
    mots: [
      "mise en demeure",
      "rappel de paiement",
      "somme due",
      "reste à payer",
      "reste a payer",
      "impayé",
      "impaye",
      "échéancier",
      "echeancier",
      "majoration",
      "recouvrement",
      "huissier",
    ],
  },
];

function normaliser(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ");
}

/** Classifie un texte extrait (OCR ou PDF). */
export function classifierTexte(
  texte: string,
  fichier: string,
  ocr: boolean,
): AnalyseDocument {
  const brut = (texte || "").trim();
  if (brut.length < 12) {
    return {
      fichier,
      categorie: "autre",
      libelle: "Non classé (peu de texte lisible)",
      confiance: "faible",
      indices: [],
      extrait: brut.slice(0, 280),
      ocr,
      erreur: brut ? undefined : "Texte insuffisant pour classer",
    };
  }

  const n = normaliser(brut);
  const scores = new Map<CategorieDocument, { score: number; hits: string[] }>();

  for (const regle of REGLES) {
    const hits: string[] = [];
    let score = 0;
    for (const mot of regle.mots) {
      if (n.includes(normaliser(mot))) {
        hits.push(mot);
        score += regle.poids;
      }
    }
    if (score > 0) scores.set(regle.categorie, { score, hits });
  }

  // Relance en complément d'un organisme
  const relance = scores.get("relance");
  let best: CategorieDocument = "autre";
  let bestScore = 0;
  let bestHits: string[] = [];

  for (const [cat, v] of scores) {
    if (cat === "relance") continue;
    if (v.score > bestScore) {
      best = cat;
      bestScore = v.score;
      bestHits = v.hits;
    }
  }

  let libelle =
    REGLES.find((r) => r.categorie === best)?.libelle || "Autre / non classé";
  if (best !== "autre" && relance && relance.score >= 2) {
    libelle = `${libelle} — possible relance / paiement`;
    bestHits = [...bestHits, ...relance.hits.slice(0, 3)];
  } else if (best === "autre" && relance && relance.score >= 2) {
    best = "relance";
    libelle = relance ? "Relance / paiement / mise en demeure" : libelle;
    bestScore = relance.score;
    bestHits = relance.hits;
  }

  const confiance: AnalyseDocument["confiance"] =
    bestScore >= 6 ? "haute" : bestScore >= 3 ? "moyenne" : "faible";

  // Extrait : premières lignes utiles
  const lignes = brut
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 20);
  const extrait = (lignes.slice(0, 4).join(" · ") || brut).slice(0, 320);

  return {
    fichier,
    categorie: best,
    libelle,
    confiance,
    indices: [...new Set(bestHits)].slice(0, 8),
    extrait,
    ocr,
  };
}

export function resumeAnalyses(analyses: AnalyseDocument[]): string {
  if (!analyses.length) return "Aucun document analysé.";
  return analyses
    .map((a) => {
      const conf =
        a.confiance === "haute"
          ? "confiance haute"
          : a.confiance === "moyenne"
            ? "confiance moyenne"
            : "confiance faible";
      const ind = a.indices.length ? ` · indices : ${a.indices.join(", ")}` : "";
      const err = a.erreur ? ` · ${a.erreur}` : "";
      return `• ${a.fichier}\n  → ${a.libelle} (${conf}${a.ocr ? ", OCR" : ""}${ind}${err})\n  Extrait : ${a.extrait || "—"}`;
    })
    .join("\n\n");
}
