"use server";

import { envoyerEmail } from "@/lib/email";
import { SITE } from "@/lib/config";
import { createAdminClient } from "@/lib/supabase/admin";

export async function envoyerDemandeRappel(formData: FormData) {
  const prenom = String(formData.get("prenom") || "").trim();
  const nom = String(formData.get("nom") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const telephone = String(formData.get("telephone") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const prestationId = String(formData.get("prestation_id") || "").trim();
  const consentement = formData.get("consentement") === "on";

  if (!prenom || !nom || !email || !telephone) {
    return { error: "Prénom, nom, e-mail et téléphone sont obligatoires." };
  }
  if (!consentement) {
    return { error: "Merci d’accepter le traitement de vos données." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Adresse e-mail invalide." };
  }

  let prestationLabel = "Non précisée";
  if (prestationId) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("prestations")
        .select("label")
        .eq("id", prestationId)
        .maybeSingle();
      if (data?.label) prestationLabel = data.label;
    } catch {
      /* ignore */
    }
  }

  const corpsTxt = [
    "Nouvelle demande de rappel",
    "",
    `Prénom : ${prenom}`,
    `Nom : ${nom}`,
    `E-mail : ${email}`,
    `Téléphone : ${telephone}`,
    `Prestation : ${prestationLabel}`,
    "",
    "Message :",
    message || "(aucun)",
  ].join("\n");

  const corpsHtml = `
    <p><strong>Nouvelle demande de rappel</strong></p>
    <p>
      ${prenom} ${nom}<br/>
      <a href="mailto:${email}">${email}</a><br/>
      Tél. : ${telephone}<br/>
      Prestation : <strong>${prestationLabel}</strong>
    </p>
    <p>${(message || "(aucun message)").replace(/\n/g, "<br/>")}</p>
  `;

  await envoyerEmail({
    to: SITE.email,
    subject: `Rappel — ${prenom} ${nom} — ${prestationLabel}`,
    text: corpsTxt,
    html: corpsHtml,
  });

  // Accusé au demandeur
  await envoyerEmail({
    to: email,
    subject: `Demande de rappel reçue — ${SITE.name}`,
    text: [
      `Bonjour ${prenom},`,
      "",
      "Votre demande de rappel a bien été reçue.",
      `Prestation concernée : ${prestationLabel}.`,
      "Katia vous recontactera dès que possible.",
      "",
      SITE.name,
      SITE.email,
    ].join("\n"),
    html: `
      <p>Bonjour ${prenom},</p>
      <p>Votre demande de rappel a bien été reçue.</p>
      <p>Prestation : <strong>${prestationLabel}</strong></p>
      <p>Katia vous recontactera dès que possible.</p>
      <p>${SITE.name}<br/>${SITE.email}</p>
    `,
  });

  return { ok: true };
}
