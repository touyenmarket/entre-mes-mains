"use client";

/**
 * OCR + texte PDF 100 % côté navigateur (gratuit, sans quota serveur).
 * tesseract.js + pdfjs chargés à la demande.
 */

import { classifierTexte, type AnalyseDocument } from "@/lib/document-analyse";

async function texteDepuisPdf(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  // Worker CDN — évite les soucis de bundling Next
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  const maxPages = Math.min(doc.numPages, 4);
  const parts: string[] = [];
  for (let i = 1; i <= maxPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((it) => ("str" in it ? String(it.str) : ""))
      .join(" ");
    parts.push(text);
  }
  return parts.join("\n");
}

async function texteDepuisImage(file: File): Promise<string> {
  const Tesseract = (await import("tesseract.js")).default;
  const result = await Tesseract.recognize(file, "fra", {
    logger: () => {},
  });
  return result.data.text || "";
}

export async function analyserFichier(file: File): Promise<AnalyseDocument> {
  const nom = file.name || "document";
  try {
    const type = file.type || "";
    let texte = "";
    let ocr = false;

    if (type === "application/pdf" || nom.toLowerCase().endsWith(".pdf")) {
      texte = await texteDepuisPdf(file);
      // PDF scanné = peu de texte → OCR page 1 via canvas serait lourd ;
      // on reste sur extraction native + message si vide
      if (texte.replace(/\s/g, "").length < 20) {
        return classifierTexte("", nom, false);
      }
    } else if (type.startsWith("image/")) {
      ocr = true;
      texte = await texteDepuisImage(file);
    } else {
      return {
        fichier: nom,
        categorie: "autre",
        libelle: "Format non analysé",
        confiance: "faible",
        indices: [],
        extrait: "",
        ocr: false,
        erreur: "Seuls PDF et images (JPG/PNG/WebP) sont analysés",
      };
    }

    return classifierTexte(texte, nom, ocr);
  } catch (e) {
    return {
      fichier: nom,
      categorie: "autre",
      libelle: "Analyse impossible",
      confiance: "faible",
      indices: [],
      extrait: "",
      ocr: false,
      erreur: e instanceof Error ? e.message : "Erreur d'analyse",
    };
  }
}

export async function analyserFichiers(
  files: File[],
): Promise<AnalyseDocument[]> {
  const out: AnalyseDocument[] = [];
  for (const f of files) {
    if (!f.size) continue;
    out.push(await analyserFichier(f));
  }
  return out;
}
