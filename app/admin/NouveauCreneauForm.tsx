"use client";

import { useState } from "react";
import { creerCreneau } from "./actions";
import type { Prestation } from "@/lib/supabase/types";
import { labelPrestation } from "@/lib/labels";

const JOURS = [
  { v: "1", l: "Lundi" },
  { v: "2", l: "Mardi" },
  { v: "3", l: "Mercredi" },
  { v: "4", l: "Jeudi" },
  { v: "5", l: "Vendredi" },
  { v: "6", l: "Samedi" },
  { v: "0", l: "Dimanche" },
];

export default function NouveauCreneauForm({
  prestations,
}: {
  prestations: Prestation[];
}) {
  const [status, setStatus] = useState<string>("");
  const [mode, setMode] = useState<"unique" | "serie">("unique");

  async function onSubmit(formData: FormData) {
    setStatus("Enregistrement…");
    formData.set("mode", mode);
    const res = await creerCreneau(formData);
    if (res && "error" in res && res.error) {
      setStatus(res.error);
      return;
    }
    const n = res && "count" in res ? Number(res.count) : 1;
    setStatus(n > 1 ? `${n} créneaux ajoutés (série).` : "Créneau ajouté.");
    (document.getElementById("form-creneau") as HTMLFormElement | null)?.reset();
    setMode("unique");
  }

  const selectClass =
    "mt-1 w-full rounded-xl border border-bronze/30 bg-forest-deep/60 px-3 py-2 text-cream";
  const labelClass = "text-sm text-cream/70";

  return (
    <form
      id="form-creneau"
      action={onSubmit}
      className="glass-card grid gap-4 rounded-2xl p-6 sm:grid-cols-2"
    >
      <div className="sm:col-span-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("unique")}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
            mode === "unique"
              ? "bg-bronze text-forest-deep"
              : "border border-bronze/30 text-cream/70"
          }`}
        >
          Date unique
        </button>
        <button
          type="button"
          onClick={() => setMode("serie")}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
            mode === "serie"
              ? "bg-bronze text-forest-deep"
              : "border border-bronze/30 text-cream/70"
          }`}
        >
          Série répétitive
        </button>
      </div>

      {mode === "unique" ? (
        <label className={labelClass}>
          Date
          <input name="date" type="date" required className={selectClass} />
        </label>
      ) : (
        <>
          <label className={labelClass}>
            Jour de la semaine
            <select name="jour_semaine" defaultValue="1" className={selectClass}>
              {JOURS.map((j) => (
                <option key={j.v} value={j.v}>
                  {j.l}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Du (début de période)
            <input name="date_debut" type="date" required className={selectClass} />
          </label>
          <label className={labelClass}>
            Au (fin de période)
            <input name="date_fin" type="date" required className={selectClass} />
          </label>
        </>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className={labelClass}>
          Début — heure
          <select name="heure" defaultValue="10" className={selectClass}>
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {String(h).padStart(2, "0")} h
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Début — minutes
          <select name="minute" defaultValue="0" className={selectClass}>
            <option value="0">00</option>
            <option value="30">30</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className={labelClass}>
          Fin — heure
          <select name="fin_heure" defaultValue="11" className={selectClass}>
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {String(h).padStart(2, "0")} h
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Fin — minutes
          <select name="fin_minute" defaultValue="0" className={selectClass}>
            <option value="0">00</option>
            <option value="30">30</option>
          </select>
        </label>
      </div>

      <label className={labelClass}>
        Format
        <select name="format" className={selectClass}>
          <option value="visio">Visio</option>
          <option value="domicile">Domicile</option>
          <option value="presentiel">Présentiel / collectif</option>
        </select>
      </label>

      <label className={labelClass}>
        Capacité
        <input
          name="capacite"
          type="number"
          min={1}
          defaultValue={1}
          className={selectClass}
        />
      </label>

      <label className={`${labelClass} sm:col-span-2`}>
        Lier à une prestation (optionnel — vide = toutes les visio / ce format)
        <select name="prestation_id" className={selectClass}>
          <option value="">Toutes les prestations de ce format</option>
          {prestations.map((p) => (
            <option key={p.id} value={p.id}>
              {labelPrestation(p.label)} ({p.format})
            </option>
          ))}
        </select>
      </label>

      <label className={`${labelClass} sm:col-span-2`}>
        Note interne
        <input name="note" className={selectClass} />
      </label>

      <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="rounded-full bg-bronze px-5 py-2.5 text-sm font-semibold text-forest-deep hover:bg-glow"
        >
          {mode === "serie" ? "Planifier la série" : "Ajouter le créneau"}
        </button>
        {status && <p className="text-sm text-glow">{status}</p>}
      </div>
      {mode === "serie" && (
        <p className="sm:col-span-2 text-xs text-cream/45">
          Un créneau est créé chaque semaine le jour choisi, entre les deux dates
          incluses, à l’horaire indiqué (tranches de 30 min).
        </p>
      )}
    </form>
  );
}
