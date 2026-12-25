"use client";

import { useState } from "react";
import { envoyerDemandeAccompagnement } from "./actions";

export default function DemandeAccompagnementForm() {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(formData: FormData) {
    setStatus("Envoi…");
    const res = await envoyerDemandeAccompagnement(formData);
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
      <select name="formule" className={input} defaultValue="50">
        <option value="30">Demi-heure — 30 €</option>
        <option value="50">Séance 45–60 min — 50 €</option>
        <option value="135">Pack 3 séances — 135 €</option>
      </select>
      <textarea
        name="message"
        rows={4}
        required
        placeholder="Décrivez brièvement le document ou la situation *"
        className={input}
      />
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-bronze">
          Documents (PDF ou images, max. 8 Mo au total)
        </label>
        <input
          name="fichiers"
          type="file"
          multiple
          accept=".pdf,image/jpeg,image/png,image/webp"
          className="w-full text-sm text-cream/70 file:mr-3 file:rounded-full file:border-0 file:bg-bronze file:px-4 file:py-2 file:text-sm file:font-semibold file:text-forest-deep"
        />
      </div>
      <label className="flex items-start gap-3 text-sm text-cream/65">
        <input type="checkbox" name="consentement" required className="mt-1" />
        <span>
          J’accepte que mes coordonnées et documents soient utilisés uniquement
          pour traiter cette demande d’accompagnement. Ils ne sont ni vendus ni
          utilisés à des fins publicitaires.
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
