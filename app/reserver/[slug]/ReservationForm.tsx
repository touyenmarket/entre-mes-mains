"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { creerReservation } from "../actions";
import { supplementKm } from "@/lib/tarification";
import { euros, formatDateHeure, formatHeure } from "@/lib/dates";
import type { Creneau, Prestation } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";

export default function ReservationForm({
  prestation,
  creneaux,
  prenom,
  nom,
  telephone,
}: {
  prestation: Prestation;
  creneaux: Creneau[];
  prenom: string;
  nom: string;
  telephone: string;
}) {
  const [adresse, setAdresse] = useState("");
  const [distance, setDistance] = useState<number | null>(null);
  const [calcStatus, setCalcStatus] = useState("");
  const [status, setStatus] = useState("");
  const [creneauId, setCreneauId] = useState<string>("");
  const km = distance ?? 0;
  const supp = prestation.km_applicable ? supplementKm(km) : 0;
  const totalCents = prestation.prix_base_cents + Math.round(supp * 100);

  const jourKey = (iso: string) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Paris",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(iso));

  const joursOrdonnes = useMemo(() => {
    const map = new Map<string, Creneau[]>();
    for (const c of creneaux) {
      const k = jourKey(c.debut_at);
      const list = map.get(k) || [];
      list.push(c);
      map.set(k, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([iso, list]) => ({
        iso,
        list: list.sort((x, y) => x.debut_at.localeCompare(y.debut_at)),
        jourNum: new Date(list[0].debut_at).toLocaleDateString("fr-FR", {
          timeZone: "Europe/Paris",
          day: "numeric",
        }),
        moisCourt: new Date(list[0].debut_at).toLocaleDateString("fr-FR", {
          timeZone: "Europe/Paris",
          month: "short",
        }),
        weekday: new Date(list[0].debut_at).toLocaleDateString("fr-FR", {
          timeZone: "Europe/Paris",
          weekday: "short",
        }),
      }));
  }, [creneaux]);

  const [startIdx, setStartIdx] = useState(0);
  const fenetre = joursOrdonnes.slice(startIdx, startIdx + 4);
  const [jourActif, setJourActif] = useState<string | null>(
    () => joursOrdonnes[0]?.iso ?? null,
  );

  const slotsDuJour = useMemo(() => {
    if (!jourActif) return [];
    return joursOrdonnes.find((j) => j.iso === jourActif)?.list || [];
  }, [jourActif, joursOrdonnes]);

  const prochain = creneaux[0];

  async function calculerDistance(value: string) {
    if (!prestation.km_applicable) return;
    const trimmed = value.trim();
    if (trimmed.length < 8) {
      setDistance(null);
      setCalcStatus("");
      return;
    }
    setCalcStatus("Calcul de l’itinéraire…");
    try {
      const res = await fetch("/api/distance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adresse: trimmed }),
      });
      const data = (await res.json()) as {
        distance_km?: number;
        error?: string;
      };
      if (!res.ok || data.error || data.distance_km == null) {
        setDistance(null);
        setCalcStatus(data.error || "Adresse introuvable.");
        return;
      }
      setDistance(data.distance_km);
      setCalcStatus(
        `Trajet calculé : ${data.distance_km} km depuis Sancheville.`,
      );
    } catch {
      setDistance(null);
      setCalcStatus("Impossible de calculer la distance pour le moment.");
    }
  }

  async function onSubmit(formData: FormData) {
    setStatus("Enregistrement…");
    const res = await creerReservation(formData);
    if (res && "error" in res && res.error) setStatus(res.error);
  }

  return (
    <form action={onSubmit} className="mt-8 space-y-6">
      <input type="hidden" name="prestation_id" value={prestation.id} />
      <input type="hidden" name="creneau_id" value={creneauId} />

      <div className="glass-card space-y-3 rounded-2xl p-6">
        <p className="text-sm font-semibold text-cream">Vos coordonnées</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            name="prenom"
            defaultValue={prenom}
            required
            placeholder="Prénom"
            className="rounded-xl border border-bronze/30 bg-forest-deep/60 px-3 py-2 text-cream"
          />
          <input
            name="nom"
            defaultValue={nom}
            required
            placeholder="Nom"
            className="rounded-xl border border-bronze/30 bg-forest-deep/60 px-3 py-2 text-cream"
          />
          <input
            name="telephone"
            defaultValue={telephone}
            placeholder="Téléphone (optionnel)"
            className="rounded-xl border border-bronze/30 bg-forest-deep/60 px-3 py-2 text-cream sm:col-span-2"
          />
        </div>
      </div>

      {prestation.km_applicable && (
        <div className="glass-card space-y-3 rounded-2xl p-6">
          <p className="text-sm font-semibold text-cream">Massage à domicile</p>
          <p className="text-sm text-cream/55">
            15 km inclus, puis 0,55 €/km. Indiquez l’adresse pour le calcul.
          </p>
          <input
            name="adresse"
            value={adresse}
            required
            onChange={(e) => {
              setAdresse(e.target.value);
              setDistance(null);
            }}
            onBlur={() => calculerDistance(adresse)}
            placeholder="N°, rue, code postal, ville"
            className="w-full rounded-xl border border-bronze/30 bg-forest-deep/60 px-3 py-2 text-cream"
          />
          <input type="hidden" name="distance_km" value={km} />
          <p className="text-sm text-cream/55">{calcStatus}</p>
          {distance != null && (
            <p className="text-sm text-cream/70">
              Séance {euros(prestation.prix_base_cents)} + supplément km{" "}
              {supp.toFixed(2).replace(".", ",")} € ={" "}
              <span className="text-glow">{euros(totalCents)}</span>
            </p>
          )}
        </div>
      )}

      <div className="glass-card space-y-5 rounded-2xl p-6">
        <div>
          <p className="text-sm font-semibold text-cream">Agenda</p>
          <p className="mt-1 text-xs text-cream/50">
            Choisissez un jour, puis un horaire disponible.
          </p>
        </div>

        {creneaux.length === 0 ? (
          <div className="space-y-3 rounded-xl border border-bronze/20 bg-forest-deep/40 p-4">
            <p className="text-sm text-cream/65">
              Aucun créneau libre pour le moment.
            </p>
            <Link
              href={`/rappel?prestation=${encodeURIComponent(prestation.slug)}`}
              className="inline-flex rounded-full bg-bronze px-5 py-2.5 text-sm font-semibold text-forest-deep hover:bg-glow"
            >
              Demander un rappel
            </Link>
          </div>
        ) : (
          <>
            {prochain && (
              <p className="inline-flex items-center gap-2 rounded-full border border-bronze/40 bg-bronze/15 px-3 py-1.5 text-xs font-semibold text-glow">
                Prochain RDV le {formatDateHeure(prochain.debut_at)}
              </p>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={startIdx <= 0}
                onClick={() => setStartIdx((i) => Math.max(0, i - 1))}
                className="rounded-full border border-bronze/30 px-2.5 py-1 text-sm text-cream/70 disabled:opacity-30"
              >
                ←
              </button>
              <div className="flex flex-1 justify-between gap-1 sm:gap-2">
                {fenetre.map((j) => {
                  const actif = jourActif === j.iso;
                  return (
                    <button
                      key={j.iso}
                      type="button"
                      onClick={() => {
                        setJourActif(j.iso);
                        setCreneauId("");
                      }}
                      className={cn(
                        "flex min-w-0 flex-1 flex-col items-center rounded-xl border px-1 py-2 text-center transition-colors",
                        actif
                          ? "border-bronze bg-bronze/25 text-glow"
                          : "border-bronze/20 text-cream/70 hover:border-bronze/40",
                      )}
                    >
                      <span className="text-[10px] uppercase tracking-wide opacity-70">
                        {j.weekday}
                      </span>
                      <span className="font-serif text-lg leading-tight">
                        {j.jourNum}
                      </span>
                      <span className="text-[10px] capitalize opacity-70">
                        {j.moisCourt}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={startIdx + 4 >= joursOrdonnes.length}
                onClick={() =>
                  setStartIdx((i) =>
                    Math.min(Math.max(0, joursOrdonnes.length - 4), i + 1),
                  )
                }
                className="rounded-full border border-bronze/30 px-2.5 py-1 text-sm text-cream/70 disabled:opacity-30"
              >
                →
              </button>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-bronze">
                Sélectionnez votre horaire
              </p>
              {slotsDuJour.length === 0 ? (
                <p className="text-sm text-cream/50">Aucun créneau ce jour-là.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {slotsDuJour.map((c) => {
                    const selected = creneauId === c.id;
                    const formatStyle =
                      c.format === "visio"
                        ? selected
                          ? "border-sky-400 bg-sky-500 text-white"
                          : "border-sky-400/50 bg-sky-500/15 text-sky-100 hover:bg-sky-500/30"
                        : c.format === "domicile"
                          ? selected
                            ? "border-amber-400 bg-amber-500 text-forest-deep"
                            : "border-amber-400/50 bg-amber-500/15 text-amber-100 hover:bg-amber-500/30"
                          : selected
                            ? "border-emerald-400 bg-emerald-500 text-white"
                            : "border-emerald-400/50 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/30";
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCreneauId(c.id)}
                        title={
                          c.format === "visio"
                            ? "Visio"
                            : c.format === "domicile"
                              ? "Domicile"
                              : "Présentiel"
                        }
                        className={cn(
                          "rounded-xl border px-2 py-2.5 text-sm font-semibold transition-colors",
                          formatStyle,
                        )}
                      >
                        {formatHeure(c.debut_at)}
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-cream/55">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Visio
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Domicile
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Présentiel
                </span>
              </div>
            </div>

            <p className="text-xs text-cream/40">
              Pas de créneau qui vous convient ?{" "}
              <Link
                href={`/rappel?prestation=${encodeURIComponent(prestation.slug)}`}
                className="text-glow underline-offset-2 hover:underline"
              >
                Demander un rappel
              </Link>
            </p>
          </>
        )}
      </div>

      <div className="glass-card space-y-3 rounded-2xl p-6">
        <p className="text-sm font-semibold text-cream">Mode de paiement</p>
        <label className="flex cursor-pointer items-start gap-3 text-sm text-cream/80">
          <input
            type="radio"
            name="mode_paiement"
            value="en_ligne"
            defaultChecked
            className="mt-1"
          />
          <span>Paiement en ligne (PayPal)</span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 text-sm text-cream/80">
          <input type="radio" name="mode_paiement" value="especes" className="mt-1" />
          <span>Paiement en espèces le jour du rendez-vous</span>
        </label>
      </div>

      <label className="flex items-start gap-3 text-sm text-cream/65">
        <input type="checkbox" name="consentement" required className="mt-1" />
        <span>
          J’accepte que mes coordonnées (et l’adresse si déplacement) soient
          utilisées pour organiser le rendez-vous et la facture. Ces données
          peuvent constituer des données de santé. Elles ne sont ni vendues ni
          utilisées à des fins publicitaires.
        </span>
      </label>

      <p className="font-serif text-2xl text-cream">Total : {euros(totalCents)}</p>

      <button
        type="submit"
        disabled={
          !creneauId ||
          creneaux.length === 0 ||
          (prestation.km_applicable && distance == null)
        }
        className="rounded-full bg-bronze px-6 py-3 text-sm font-semibold text-forest-deep hover:bg-glow disabled:opacity-50"
      >
        Confirmer la réservation
      </button>
      {status && <p className="text-sm text-glow">{status}</p>}
    </form>
  );
}
