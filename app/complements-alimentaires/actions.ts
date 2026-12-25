"use server";

import { envoyerEmail } from "@/lib/email";
import { SITE } from "@/lib/config";
import { requireAdmin } from "@/lib/auth";

export async function envoyerDemandeComplements(formData: FormData) {
  const gate = await requireAdmin();
  if (!gate.ok) return { error: "Accès non autorisé." };

  const prenom = String(formData.get("prenom") || "").trim();
  const nom = String(formData.get("nom") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const telephone = String(formData.get("telephone") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const formule = String(formData.get("formule") || "60");
  const consentement = formData.get("consentement") === "on";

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
    formule === "40"
      ? "Point ciblé 30 min (40 €)"
      : formule === "45"
        ? "Suivi 30 min (45 €)"
        : "Bilan compléments 45–60 min (60 €)";

  const corps = [
    "Demande — bilan / conseil compléments alimentaires (visio)",
    "",
    `${prenom} ${nom}`,
    `E-mail : ${email}`,
    telephone ? `Tél. : ${telephone}` : "",
    `Formule : ${formuleLabel}`,
    "",
    message,
  ]
    .filter(Boolean)
    .join("\n");

  await envoyerEmail({
    to: SITE.email,
    subject: `Compléments alimentaires — ${prenom} ${nom}`,
    text: corps,
    html: `<p><strong>Demande conseil compléments alimentaires</strong></p>
      <p>${prenom} ${nom}<br/><a href="mailto:${email}">${email}</a>
      ${telephone ? `<br/>Tél. : ${telephone}` : ""}</p>
      <p>Formule : ${formuleLabel}</p>
      <p>${message.replace(/\n/g, "<br/>")}</p>`,
  });

  await envoyerEmail({
    to: email,
    subject: `Demande reçue — ${SITE.name}`,
    text: [
      `Bonjour ${prenom},`,
      "",
      "Votre demande concernant les compléments alimentaires a bien été reçue.",
      `Formule indiquée : ${formuleLabel}.`,
      "Vous serez recontacté·e pour convenir d’un créneau.",
      "",
      SITE.name,
    ].join("\n"),
    html: `<p>Bonjour ${prenom},</p>
      <p>Votre demande concernant les compléments alimentaires a bien été reçue.</p>
      <p>Formule : <strong>${formuleLabel}</strong></p>
      <p>Vous serez recontacté·e pour convenir d’un créneau.</p>
      <p>${SITE.name}</p>`,
  });

  return { ok: true };
}
