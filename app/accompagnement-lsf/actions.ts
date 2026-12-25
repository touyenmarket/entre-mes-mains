"use server";

import { envoyerEmail } from "@/lib/email";
import { SITE } from "@/lib/config";
import { requireAdmin } from "@/lib/auth";
import {
  resumeAnalyses,
  type AnalyseDocument,
} from "@/lib/document-analyse";

const MAX_TOTAL = 8 * 1024 * 1024;

function parseAnalyses(raw: string): AnalyseDocument[] {
  try {
    const data = JSON.parse(raw || "[]");
    if (!Array.isArray(data)) return [];
    return data as AnalyseDocument[];
  } catch {
    return [];
  }
}

export async function envoyerDemandeAccompagnement(formData: FormData) {
  const gate = await requireAdmin();
  if (!gate.ok) return { error: "Accès non autorisé." };

  const prenom = String(formData.get("prenom") || "").trim();
  const nom = String(formData.get("nom") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const telephone = String(formData.get("telephone") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const formule = String(formData.get("formule") || "50");
  const consentement = formData.get("consentement") === "on";
  const analyses = parseAnalyses(String(formData.get("analyse_json") || "[]"));

  if (!prenom || !nom || !email || !message) {
    return { error: "Prénom, nom, e-mail et message sont obligatoires." };
  }
  if (!consentement) {
    return { error: "Merci d’accepter le traitement de vos données." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Adresse e-mail invalide." };
  }

  const formuleLabel =
    formule === "30"
      ? "Demi-heure (30 €)"
      : formule === "135"
        ? "Pack 3 séances (135 €)"
        : "Séance 45–60 min (50 €)";

  const files = formData
    .getAll("fichiers")
    .filter((f): f is File => f instanceof File && f.size > 0);
  let total = 0;
  const attachments: {
    filename: string;
    content: Buffer;
    contentType: string;
  }[] = [];

  for (const f of files) {
    total += f.size;
    if (total > MAX_TOTAL) {
      return { error: "Fichiers trop volumineux (max. 8 Mo au total)." };
    }
    const buf = Buffer.from(await f.arrayBuffer());
    attachments.push({
      filename: f.name || "document",
      content: buf,
      contentType: f.type || "application/octet-stream",
    });
  }

  const blocAnalyse = analyses.length
    ? [
        "",
        "—— Pré-analyse automatique (indicative, peut être erronée) ——",
        resumeAnalyses(analyses),
        "—— Fin pré-analyse ——",
      ].join("\n")
    : "\n(Aucune pré-analyse disponible)";

  const corps = [
    "Demande — accompagnement administratif LSF (visio)",
    "",
    `${prenom} ${nom}`,
    `E-mail : ${email}`,
    telephone ? `Tél. : ${telephone}` : "",
    `Formule : ${formuleLabel}`,
    `Pièces jointes : ${attachments.length}`,
    "",
    message,
    blocAnalyse,
  ]
    .filter(Boolean)
    .join("\n");

  const htmlAnalyse = analyses.length
    ? `<div style="margin-top:16px;padding:12px;border:1px solid #c4a574;border-radius:8px;background:#faf6f0">
        <p style="margin:0 0 8px;font-weight:600">Pré-analyse automatique (indicative — à vérifier)</p>
        ${analyses
          .map(
            (a) => `<p style="margin:0 0 10px;font-size:14px">
              <strong>${a.fichier}</strong><br/>
              → ${a.libelle} <em>(${a.confiance}${a.ocr ? ", OCR" : ""})</em>
              ${a.indices.length ? `<br/>Indices : ${a.indices.join(", ")}` : ""}
              ${a.extrait ? `<br/><span style="color:#555">Extrait : ${a.extrait.replace(/</g, "&lt;")}</span>` : ""}
              ${a.erreur ? `<br/><span style="color:#884">${a.erreur}</span>` : ""}
            </p>`,
          )
          .join("")}
      </div>`
    : "";

  await envoyerEmail({
    to: SITE.email,
    subject: `Accompagnement LSF — ${prenom} ${nom}${
      analyses[0] ? ` · ${analyses[0].libelle}` : ""
    }`,
    text: corps,
    html: `<p><strong>Demande accompagnement administratif LSF</strong></p>
      <p>${prenom} ${nom}<br/><a href="mailto:${email}">${email}</a>
      ${telephone ? `<br/>Tél. : ${telephone}` : ""}</p>
      <p>Formule : ${formuleLabel}</p>
      <p>${message.replace(/\n/g, "<br/>")}</p>
      <p>${attachments.length} fichier(s) en pièce jointe.</p>
      ${htmlAnalyse}`,
    attachments: attachments.length ? attachments : undefined,
  });

  await envoyerEmail({
    to: email,
    subject: `Demande reçue — ${SITE.name}`,
    text: [
      `Bonjour ${prenom},`,
      "",
      "Votre demande d’accompagnement administratif en LSF a bien été reçue.",
      `Formule indiquée : ${formuleLabel}.`,
      "Vous serez recontacté·e pour convenir d’un créneau.",
      "",
      SITE.name,
    ].join("\n"),
    html: `<p>Bonjour ${prenom},</p>
      <p>Votre demande d’accompagnement administratif en LSF a bien été reçue.</p>
      <p>Formule : <strong>${formuleLabel}</strong></p>
      <p>Vous serez recontacté·e pour convenir d’un créneau.</p>
      <p>${SITE.name}</p>`,
  });

  return { ok: true };
}
