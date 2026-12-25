"use client";

import { useState } from "react";
import { envoyerDemandeRappel } from "./actions";

type Presta = { id: string; label: string; slug: string };

export default function RappelForm({
  prestations,
  preselectedSlug,
}: {
  prestations: Presta[];
  preselectedSlug?: string;
}) {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);
  const defaultId =
    prestations.find((p) => p.slug === preselectedSlug)?.id ||
    prestations[0]?.id ||
    "";

  async function onSubmit(formData: FormData) {
    setStatus("Envoi…");
    const res = await envoyerDemandeRappel(formData);
    if (res && "error" in res && res.error) {
      setStatus(res.error);
      return;
    }
    setDone(true);
    setStatus("");
  }

  if (done) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center">
        <p className="font-serif text-2xl text-cream">Demande envoyée</p>
        <p className="mt-3 text-sm text-cream/65">
          Merci. Katia a reçu votre demande et vous rappellera dès que possible.
        </p>
      </div>
    );
  }

  const input =
    "w-full rounded-xl border border-bronze/30 bg-forest-deep/60 px-3 py-2.5 text-cream placeholder:text-cream/35";

  return (
    <form action={onSubmit} className="glass-card space-y-4 rounded-2xl p-6 sm:p-8">
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="prenom" required placeholder="Prénom *" className={input} />
        <input name="nom" required placeholder="Nom *" className={input} />
        <input
          name="email"
          type="email"
          required
          placeholder="Adresse e-mail *"
          className={input}
        />
        <input
          name="telephone"
          required
          placeholder="Numéro de mobile *"
          className={input}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-bronze">
          Prestation concernée
        </label>
        <select
          name="prestation_id"
          defaultValue={defaultId}
          className={input}
        >
          <option value="">— Choisir une prestation —</option>
          {prestations.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-cream/45">
          Le rappel porte sur cette offre (visio, massage, atelier…).
        </p>
      </div>

      <textarea
        name="message"
        rows={4}
        placeholder="Votre message (disponibilités, questions…)"
        className={input}
      />

      <label className="flex items-start gap-3 text-sm text-cream/65">
        <input type="checkbox" name="consentement" required className="mt-1" />
        <span>
          J’accepte que mes coordonnées soient utilisées pour être recontacté·e
          au sujet de cette demande. Elles ne sont ni vendues ni utilisées à des
          fins publicitaires.
        </span>
      </label>

      <button
        type="submit"
        className="w-full rounded-full bg-bronze px-6 py-3 text-sm font-semibold text-forest-deep hover:bg-glow sm:w-auto"
      >
        Envoyer ma demande de rappel
      </button>
      {status && <p className="text-sm text-glow">{status}</p>}
    </form>
  );
}
