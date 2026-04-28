"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCoachStorage } from "@/lib/storage";
import type { CautionLevel, LoadUnit, UserSettings, Weekday } from "@/types/training";

const TOTAL_STEPS = 8;

const weekdayOptions: Array<{ value: Weekday; label: string }> = [
  { value: "monday", label: "Lundi" },
  { value: "tuesday", label: "Mardi" },
  { value: "wednesday", label: "Mercredi" },
  { value: "thursday", label: "Jeudi" },
  { value: "friday", label: "Vendredi" },
  { value: "saturday", label: "Samedi" },
  { value: "sunday", label: "Dimanche" }
];

const goalOptions = [
  { value: "Recomposition physique : perdre du gras, garder et prendre du muscle.", label: "Recomposition", desc: "Perdre du gras + préserver le muscle" },
  { value: "Prise de masse : gagner du muscle en priorité.", label: "Prise de masse", desc: "Prioriser le gain musculaire" },
  { value: "Perte de gras : déficit contrôlé.", label: "Perte de gras", desc: "Brûler les graisses en douceur" },
  { value: "Performance : force et endurance.", label: "Performance", desc: "Devenir plus fort et endurant" },
  { value: "Santé générale : bouger mieux, récupérer.", label: "Santé", desc: "Bien-être et récupération" }
];

const cardioOptions = ["Faible", "Modéré", "Bon", "Excellent"];
const sleepOptions = ["Régulier", "Irrégulier", "Mauvais"];
const cautionOptions: Array<{ value: CautionLevel; label: string; desc: string }> = [
  { value: "prudent", label: "Prudent", desc: "Progressions lentes, priorité à la sécurité" },
  { value: "normal", label: "Normal", desc: "Équilibre progression / récupération" },
  { value: "agressif", label: "Agressif", desc: "Progressions rapides, haut volume" }
];

type OnboardingData = {
  athleteName: string;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  mainGoal: string;
  hasEveningSport: boolean;
  judoDays: Weekday[];
  benchOneRepMaxKg: number;
  loadUnit: LoadUnit;
  cardioLevel: string;
  sleepQuality: string;
  medicalNotes: string;
  gym: string;
  cautionLevel: CautionLevel;
  aiEnabled: boolean;
};

const initialData: OnboardingData = {
  athleteName: "",
  age: 30,
  heightCm: 175,
  currentWeightKg: 80,
  targetWeightKg: 75,
  mainGoal: goalOptions[0].value,
  hasEveningSport: false,
  judoDays: [],
  benchOneRepMaxKg: 0,
  loadUnit: "kg",
  cardioLevel: "Modéré",
  sleepQuality: "Régulier",
  medicalNotes: "",
  gym: "",
  cautionLevel: "normal",
  aiEnabled: false
};

export function OnboardingFlow() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>(initialData);
  const { completeOnboarding, settings } = useCoachStorage();
  const router = useRouter();

  const patch = (partial: Partial<OnboardingData>) => setData((d) => ({ ...d, ...partial }));

  const canAdvance = () => {
    if (step === 1) return data.athleteName.trim().length > 0 && data.age > 0 && data.heightCm > 0;
    if (step === 2) return data.currentWeightKg > 0 && data.targetWeightKg > 0;
    return true;
  };

  const next = () => {
    if (step < TOTAL_STEPS) setStep(step + 1);
  };

  const back = () => {
    if (step > 1) setStep(step - 1);
  };

  const finish = () => {
    const nextSettings: UserSettings = {
      ...settings,
      athleteName: data.athleteName,
      age: data.age,
      heightCm: data.heightCm,
      currentWeightKg: data.currentWeightKg,
      targetWeightKg: data.targetWeightKg,
      mainGoal: data.mainGoal,
      judoDays: data.judoDays,
      benchOneRepMaxKg: data.benchOneRepMaxKg || 0,
      loadUnit: data.loadUnit,
      gym: data.gym,
      cautionLevel: data.cautionLevel,
      aiEnabled: data.aiEnabled,
      darkMode: false
    };
    completeOnboarding(nextSettings);
    router.replace("/");
  };

  const progress = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="mx-auto min-h-screen w-full max-w-xl px-4 pt-8 pb-10 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff7a18] to-[#ff4d00] text-sm font-black text-white shadow-[0_4px_14px_rgba(255,90,0,0.45)]">
          A
        </span>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-white/35">AthletIQ</p>
          <p className="text-[13px] font-black text-white/70">Configuration initiale</p>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-black uppercase text-white/40">Étape {step} / {TOTAL_STEPS}</p>
          <p className="text-xs font-bold text-white/40">{progress}%</p>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-sky transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {step === 1 && (
          <StepWrapper subtitle="Quelques infos pour personnaliser ton programme." title="Bienvenue 👋">
            <TextField
              label="Ton prénom"
              onChange={(v) => patch({ athleteName: v })}
              placeholder="ex. Alex"
              value={data.athleteName}
            />
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="Âge" max={80} min={14} onChange={(v) => patch({ age: v })} value={data.age} />
              <NumberField label="Taille (cm)" max={230} min={140} onChange={(v) => patch({ heightCm: v })} value={data.heightCm} />
            </div>
          </StepWrapper>
        )}

        {step === 2 && (
          <StepWrapper subtitle="On calibre les objectifs corporels." title="Ton poids">
            <div className="grid grid-cols-2 gap-3">
              <NumberField
                label="Poids actuel (kg)"
                max={250}
                min={30}
                onChange={(v) => patch({ currentWeightKg: v })}
                step={0.5}
                value={data.currentWeightKg}
              />
              <NumberField
                label="Objectif poids (kg)"
                max={250}
                min={30}
                onChange={(v) => patch({ targetWeightKg: v })}
                step={0.5}
                value={data.targetWeightKg}
              />
            </div>
          </StepWrapper>
        )}

        {step === 3 && (
          <StepWrapper subtitle="Ça oriente les priorités de ton programme." title="Ton objectif">
            <div className="space-y-2">
              {goalOptions.map((goal) => (
                <button
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    data.mainGoal === goal.value
                      ? "border-sky/50 bg-sky/10"
                      : "border-white/10 bg-white/5"
                  }`}
                  key={goal.value}
                  onClick={() => patch({ mainGoal: goal.value })}
                  type="button"
                >
                  <p className={`font-black ${data.mainGoal === goal.value ? "text-sky" : "text-white"}`}>
                    {goal.label}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white/50">{goal.desc}</p>
                </button>
              ))}
            </div>
          </StepWrapper>
        )}

        {step === 4 && (
          <StepWrapper subtitle="Pour adapter la charge les jours chargés." title="Planning hebdomadaire">
            <div className="space-y-3">
              <ToggleCard
                checked={data.hasEveningSport}
                desc="Judo, foot, arts martiaux…"
                label="Tu pratiques un sport le soir ?"
                onChange={(v) => patch({ hasEveningSport: v, judoDays: v ? data.judoDays : [] })}
              />
              {data.hasEveningSport && (
                <div>
                  <p className="mb-2 text-sm font-bold text-white/60">Quels jours ?</p>
                  <div className="grid grid-cols-2 gap-2">
                    {weekdayOptions.map((day) => {
                      const checked = data.judoDays.includes(day.value);
                      return (
                        <button
                          className={`flex min-h-11 items-center gap-2 rounded-md border px-3 font-bold transition ${
                            checked ? "border-sky/40 bg-sky/10 text-sky" : "border-white/8 bg-white/5 text-white/60"
                          }`}
                          key={day.value}
                          onClick={() => {
                            const next = checked
                              ? data.judoDays.filter((d) => d !== day.value)
                              : [...data.judoDays, day.value];
                            patch({ judoDays: next });
                          }}
                          type="button"
                        >
                          {checked ? "✓" : "○"} {day.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </StepWrapper>
        )}

        {step === 5 && (
          <StepWrapper
            subtitle="Laisse à 0 si tu ne sais pas — ça s'ajustera avec tes séances."
            title="Tes repères de force"
          >
            <NumberField
              label="Développé couché 1RM estimé (kg)"
              max={300}
              min={0}
              onChange={(v) => patch({ benchOneRepMaxKg: v })}
              step={2.5}
              value={data.benchOneRepMaxKg}
            />
            <div>
              <p className="mb-2 text-sm font-bold text-white/60">Unité de charge</p>
              <div className="grid grid-cols-2 gap-2">
                {(["kg", "lb"] as LoadUnit[]).map((unit) => (
                  <button
                    className={`h-12 rounded-md border font-black transition ${
                      data.loadUnit === unit
                        ? "border-sky/50 bg-sky/10 text-sky"
                        : "border-white/10 bg-white/5 text-white/60"
                    }`}
                    key={unit}
                    onClick={() => patch({ loadUnit: unit })}
                    type="button"
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>
          </StepWrapper>
        )}

        {step === 6 && (
          <StepWrapper subtitle="Pour adapter l'intensité cardio et la récupération." title="Ta condition actuelle">
            <div>
              <p className="mb-2 text-sm font-bold text-white/60">Niveau cardio</p>
              <div className="grid grid-cols-2 gap-2">
                {cardioOptions.map((opt) => (
                  <button
                    className={`h-12 rounded-md border font-black transition ${
                      data.cardioLevel === opt
                        ? "border-sky/50 bg-sky/10 text-sky"
                        : "border-white/10 bg-white/5 text-white/60"
                    }`}
                    key={opt}
                    onClick={() => patch({ cardioLevel: opt })}
                    type="button"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-bold text-white/60">Qualité du sommeil</p>
              <div className="grid grid-cols-3 gap-2">
                {sleepOptions.map((opt) => (
                  <button
                    className={`h-12 rounded-md border text-sm font-black transition ${
                      data.sleepQuality === opt
                        ? "border-sky/50 bg-sky/10 text-sky"
                        : "border-white/10 bg-white/5 text-white/60"
                    }`}
                    key={opt}
                    onClick={() => patch({ sleepQuality: opt })}
                    type="button"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block">
                <span className="text-sm font-bold text-white/60">Blessures ou points de vigilance <span className="text-white/35">(optionnel)</span></span>
                <textarea
                  className="mt-1 min-h-20 w-full resize-none rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
                  onChange={(e) => patch({ medicalNotes: e.target.value })}
                  placeholder="ex. poignet droit tendinite, genou gauche fragile…"
                  value={data.medicalNotes}
                />
              </label>
            </div>
          </StepWrapper>
        )}

        {step === 7 && (
          <StepWrapper subtitle="Pour personnaliser tes séances et les alertes de progression." title="Ta salle & prudence">
            <TextField
              label={`Nom de ta salle ${String.fromCharCode(40)}optionnel${String.fromCharCode(41)}`}
              onChange={(v) => patch({ gym: v })}
              placeholder="ex. One Air, Basic Fit…"
              value={data.gym}
            />
            <div>
              <p className="mb-2 text-sm font-bold text-white/60">Niveau de prudence</p>
              <div className="space-y-2">
                {cautionOptions.map((opt) => (
                  <button
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      data.cautionLevel === opt.value
                        ? "border-sky/50 bg-sky/10"
                        : "border-white/10 bg-white/5"
                    }`}
                    key={opt.value}
                    onClick={() => patch({ cautionLevel: opt.value })}
                    type="button"
                  >
                    <p className={`font-black ${data.cautionLevel === opt.value ? "text-sky" : "text-white"}`}>
                      {opt.label}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-white/50">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </StepWrapper>
        )}

        {step === 8 && (
          <StepWrapper subtitle="Tu pourras tout modifier dans les paramètres." title="Presque prêt !">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
              <SummaryRow label="Nom" value={data.athleteName} />
              <SummaryRow label="Âge / Taille" value={`${data.age} ans · ${data.heightCm} cm`} />
              <SummaryRow label="Poids" value={`${data.currentWeightKg} kg → ${data.targetWeightKg} kg`} />
              <SummaryRow label="Objectif" value={goalOptions.find((g) => g.value === data.mainGoal)?.label ?? "-"} />
              <SummaryRow label="Judo" value={data.judoDays.length > 0 ? `${data.judoDays.length}x/semaine` : "Non"} />
              <SummaryRow label="Bench 1RM" value={data.benchOneRepMaxKg > 0 ? `${data.benchOneRepMaxKg} kg` : "Non renseigné"} />
              <SummaryRow label="Prudence" value={data.cautionLevel} />
            </div>

            <ToggleCard
              checked={data.aiEnabled}
              desc="Analyse tes séances et génère des conseils personnalisés."
              label="Activer l'analyse IA"
              onChange={(v) => patch({ aiEnabled: v })}
            />

            <button
              className="h-14 w-full rounded-md bg-coral px-4 text-base font-black text-white shadow-soft transition hover:bg-coral/90"
              onClick={finish}
              type="button"
            >
              Commencer avec AthletIQ
            </button>
          </StepWrapper>
        )}
      </div>

      {/* Navigation */}
      {step < TOTAL_STEPS && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            className="h-12 rounded-md border border-white/10 bg-white/8 font-black text-white disabled:opacity-30"
            disabled={step === 1}
            onClick={back}
            type="button"
          >
            Retour
          </button>
          <button
            className="h-12 rounded-md bg-sky px-4 font-black text-white disabled:opacity-40"
            disabled={!canAdvance()}
            onClick={next}
            type="button"
          >
            Continuer
          </button>
        </div>
      )}
      {step === TOTAL_STEPS && (
        <button
          className="mt-4 h-11 w-full rounded-md border border-white/10 bg-white/8 font-black text-white/60"
          onClick={back}
          type="button"
        >
          Retour
        </button>
      )}
    </div>
  );
}

function StepWrapper({ children, subtitle, title }: { children: React.ReactNode; subtitle?: string; title: string }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black leading-tight text-white">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm font-semibold text-white/55">{subtitle}</p> : null}
      </div>
      {children}
    </div>
  );
}

function TextField({
  label,
  onChange,
  placeholder,
  value
}: {
  label: string;
  onChange: (v: string) => void;
  placeholder?: string;
  value: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-white/60">{label}</span>
      <input
        className="mt-1 h-12 w-full rounded-md border border-white/10 bg-white/5 px-3 font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        type="text"
        value={value}
      />
    </label>
  );
}

function NumberField({
  label,
  max,
  min,
  onChange,
  step = 1,
  value
}: {
  label: string;
  max?: number;
  min?: number;
  onChange: (v: number) => void;
  step?: number;
  value: number;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-white/60">{label}</span>
      <input
        className="mt-1 h-12 w-full rounded-md border border-white/10 bg-white/5 px-3 font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
        inputMode="decimal"
        max={max}
        min={min}
        onChange={(e) => onChange(Number(e.target.value))}
        step={step}
        type="number"
        value={value}
      />
    </label>
  );
}

function ToggleCard({
  checked,
  desc,
  label,
  onChange
}: {
  checked: boolean;
  desc: string;
  label: string;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      className={`w-full rounded-xl border p-4 text-left transition ${
        checked ? "border-sky/50 bg-sky/10" : "border-white/10 bg-white/5"
      }`}
      onClick={() => onChange(!checked)}
      type="button"
    >
      <div className="flex items-center justify-between gap-3">
        <p className={`font-black ${checked ? "text-sky" : "text-white"}`}>{label}</p>
        <span className={`h-6 w-10 rounded-full transition ${checked ? "bg-sky" : "bg-white/20"}`} />
      </div>
      <p className="mt-0.5 text-sm font-semibold text-white/50">{desc}</p>
    </button>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 border-b border-white/8 last:border-b-0">
      <p className="text-sm font-bold text-white/50">{label}</p>
      <p className="text-sm font-black text-white">{value}</p>
    </div>
  );
}
