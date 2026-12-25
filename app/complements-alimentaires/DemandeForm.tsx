"use client";

import { useState } from "react";
import { envoyerDemandeComplements } from "./actions";

export default function DemandeComplementsForm() {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(formData: FormData) {
    setStatus("Envoi…");
    const res = await envoyerDemandeComplements(formData);
    if (res && "error" in res && res.error) {
      setStatus(res.error);
      return;
    }
    setDone(true);
    setStatus("");
  }

  if (done) {
    return (
      <div className="glass-card rounded-2xl p-6 text-center">
        <p className="font-serif text-xl text-cream">Demande envoyée</p>
        <p className="mt-2 text-sm text-cream/65">
          Merci. Vous serez recontacté·e pour convenir d’un créneau.
        </p>
      </div>
    );
  }

  const input =
    "w-full rounded-xl border border-bronze/30 bg-forest-deep/60 px-3 py-2.5 text-cream placeholder:text-cream/35";

  return (
    <form action={onSubmit} className="glass-card space-y-4 rounded-2xl p-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="prenom" required placeholder="Prénom *" className={input} />
        <input name="nom" required placeholder="Nom *" className={input} />
        <input
          name="email"
          type="email"
          required
          placeholder="E-mail *"
          className={input}
        />
        <input
          name="telephone"
          placeholder="Téléphone (optionnel)"
          className={input}
        />
      </div>
      <select name="formule" className={input} defaultValue="60">
        <option value="40">Point ciblé 30 min — 40 €</option>
        <option value="60">Bilan 45–60 min — 60 €</option>
        <option value="45">Suivi 30 min — 45 €</option>
      </select>
      <textarea
        name="message"
        rows={4}
        required
        placeholder="Votre situation, ce que vous prenez déjà, ce que vous souhaitez clarifier *"
        className={input}
      />
      <label className="flex items-start gap-3 text-sm text-cream/65">
        <input type="checkbox" name="consentement" required className="mt-1" />
        <span>
          J’accepte que mes coordonnées soient utilisées uniquement pour traiter
          cette demande. Aucune donnée n’est revendue.
        </span>
      </label>
      <button
        type="submit"
        className="rounded-full bg-bronze px-6 py-3 text-sm font-semibold text-forest-deep hover:bg-glow"
      >
        Envoyer la demande
      </button>
      {status && <p className="text-sm text-glow">{status}</p>}
    </form>
  );
}
