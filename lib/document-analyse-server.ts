"use server";

/**
 * Secours serveur : extraction texte PDF (gratuit, sans API externe).
 * Les images restent dépendantes de l’OCR navigateur.
 */

import { classifierTexte, type AnalyseDocument } from "@/lib/document-analyse";

export async function analyserPdfBuffer(
  buffer: Buffer,
  filename: string,
): Promise<AnalyseDocument> {
  try {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const data = new Uint8Array(buffer);
    const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
    const maxPages = Math.min(doc.numPages, 5);
    const parts: string[] = [];
    for (let i = 1; i <= maxPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items
        .map((it: unknown) => {
          if (it && typeof it === "object" && "str" in it) {
            return String((it as { str: string }).str);
          }
          return "";
        })
        .join(" ");
      parts.push(text);
    }
    const texte = parts.join("\n");
    return classifierTexte(texte, filename, false);
  } catch (e) {
    return {
      fichier: filename,
      categorie: "autre",
      libelle: "Non classé (extraction PDF échouée)",
      confiance: "faible",
      indices: [],
      extrait: "",
      ocr: false,
      erreur: e instanceof Error ? e.message : "Erreur PDF serveur",
    };
  }
}

export async function analyserFichiersServeur(
  files: { filename: string; content: Buffer; contentType: string }[],
): Promise<AnalyseDocument[]> {
  const out: AnalyseDocument[] = [];
  for (const f of files) {
    const name = f.filename || "document";
    const isPdf =
      f.contentType === "application/pdf" ||
      name.toLowerCase().endsWith(".pdf");
    const isImage = (f.contentType || "").startsWith("image/");

    if (isPdf) {
      out.push(await analyserPdfBuffer(f.content, name));
    } else if (isImage) {
      out.push({
        fichier: name,
        categorie: "autre",
        libelle: "Image — ouvrir le fichier (OCR navigateur non reçu)",
        confiance: "faible",
        indices: [],
        extrait: "",
        ocr: false,
        erreur:
          "Pré-analyse image non transmise ; se baser sur la pièce jointe",
      });
    } else {
      out.push({
        fichier: name,
        categorie: "autre",
        libelle: "Format non analysé",
        confiance: "faible",
        indices: [],
        extrait: "",
        ocr: false,
      });
    }
  }
  return out;
}
