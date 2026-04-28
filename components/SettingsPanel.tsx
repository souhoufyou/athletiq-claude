"use client";

import { useState } from "react";
import { useCoachStorage } from "@/lib/storage";
import type {
  CautionLevel,
  Equipment,
  ExperienceLevel,
  PrimaryGoal,
  Profile,
  SessionDurationPreference,
  UserSex,
  Weekday,
  WeightEntry
} from "@/types/training";

const AVATAR_CHOICES = ["💪", "🏋️", "🥋", "🏃", "🤸", "🧘", "👤", "🦁", "🔥", "⚡"];

const goalLabels: Record<PrimaryGoal, string> = {
  "perte-gras": "Perte de gras",
  "prise-masse": "Prise de masse",
  recomposition: "Recomposition",
  performance: "Performance",
  sante: "Santé"
};

const equipmentLabels: Record<Equipment, string> = {
  "salle-complete": "Salle complète",
  "halteres-maison": "Maison équipée",
  "poids-corps": "Poids du corps"
};

const experienceLabels: Record<ExperienceLevel, string> = {
  debutant: "Débutant",
  intermediaire: "Intermédiaire",
  avance: "Avancé"
};

const sexLabels: Record<UserSex, string> = {
  female: "Femme",
  male: "Homme",
  other: "Autre",
  "prefer-not-to-say": "Non renseigné"
};

const durationLabels: Record<SessionDurationPreference, string> = {
  short: "35-45 min",
  standard: "50-65 min",
  long: "70-90 min"
};

const weekdays: Array<{ value: Weekday; label: string }> = [
  { value: "monday", label: "Lundi" },
  { value: "tuesday", label: "Mardi" },
  { value: "wednesday", label: "Mercredi" },
  { value: "thursday", label: "Jeudi" },
  { value: "friday", label: "Vendredi" },
  { value: "saturday", label: "Samedi" },
  { value: "sunday", label: "Dimanche" }
];

export function SettingsPanel() {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const {
    activeProfileId,
    createProfile,
    deleteProfile,
    history,
    isReady,
    profiles,
    regenerateProgram,
    renameProfile,
    resetAll,
    setSettings,
    settings,
    switchProfile
  } = useCoachStorage();

  if (!isReady) {
    return <div className="rounded-lg bg-white p-5 font-bold shadow-soft">Chargement...</div>;
  }

  return (
    <div className="space-y-4">
      <ProfilesSection
        activeProfileId={activeProfileId}
        onCreate={createProfile}
        onDelete={deleteProfile}
        onRename={renameProfile}
        onSwitch={switchProfile}
        profiles={profiles}
      />
      <section className="overflow-hidden rounded-2xl border border-white/10 premium-gradient p-5 text-white shadow-soft">
        <p className="text-xs font-black uppercase text-sky">Profil sportif</p>
        <h2 className="mt-1 text-2xl font-black">{settings.athleteName}</h2>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <ProfileTile label="Âge" value={`${settings.age} ans`} />
          <ProfileTile label="Taille" value={`${settings.heightCm} cm`} />
          <ProfileTile label="Poids actuel" value={`${settings.currentWeightKg} kg`} />
          <ProfileTile label="Objectif" value={`~${settings.targetWeightKg} kg`} />
        </div>
        <p className="mt-4 text-sm font-semibold text-white/70">{settings.mainGoal}</p>
        <p className="mt-2 text-sm font-semibold text-white/50">
          {settings.gym ? `Salle ${settings.gym} · ` : ""}Judo {settings.judoDays.length > 0 ? `${settings.judoDays.length}x/semaine` : "non planifié"}
        </p>
      </section>

      <section className="card-dark p-4">
        <h2 className="text-xl font-black text-white">Mesures</h2>
        <label className="mt-4 block">
          <span className="text-sm font-bold text-white/60">Prénom</span>
          <input
            className="mt-1 h-12 w-full rounded-md border border-white/10 px-3 font-semibold outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
            onChange={(event) => setSettings({ ...settings, athleteName: event.target.value })}
            placeholder="Ton prénom"
            value={settings.athleteName}
          />
        </label>
        <label className="mt-4 block">
          <span className="text-sm font-bold text-white/60">Profil biologique</span>
          <select
            className="mt-1 h-12 w-full rounded-md border border-white/10 bg-white/5 px-3 font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
            onChange={(event) => setSettings({ ...settings, sex: event.target.value as UserSex })}
            value={settings.sex}
          >
            {(Object.entries(sexLabels) as Array<[UserSex, string]>).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <NumberField
            label="Poids actuel"
            onChange={(value) => setSettings({ ...settings, currentWeightKg: value })}
            value={settings.currentWeightKg}
          />
          <NumberField
            label="Objectif poids"
            onChange={(value) => setSettings({ ...settings, targetWeightKg: value })}
            value={settings.targetWeightKg}
          />
        </div>
        <NumberField
          className="mt-4"
          label="1RM développé couché"
          onChange={(value) => setSettings({ ...settings, benchOneRepMaxKg: value })}
          value={settings.benchOneRepMaxKg}
        />
        <label className="mt-4 block">
          <span className="text-sm font-bold text-ink/60">Unité de charge</span>
          <select
            className="mt-1 h-12 w-full rounded-md border border-black/10 bg-white px-3 font-semibold outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
            onChange={(event) =>
              setSettings({ ...settings, loadUnit: event.target.value === "lb" ? "lb" : "kg" })
            }
            value={settings.loadUnit}
          >
            <option value="kg">kg</option>
            <option value="lb">lb</option>
          </select>
        </label>
      </section>

      <section className="card-dark p-4">
        <h2 className="text-xl font-black text-white">Planification</h2>
        <p className="mt-1 text-sm font-semibold text-white/55">Jours de judo</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {weekdays.map((day) => {
            const checked = settings.judoDays.includes(day.value);

            return (
              <label
                className={`flex min-h-12 items-center gap-2 rounded-md border px-3 font-bold ${
                  checked ? "border-sky/40 bg-sky/10 text-sky" : "border-white/8 bg-white/5 text-white/60"
                }`}
                key={day.value}
              >
                <input
                  checked={checked}
                  onChange={(event) => {
                    const nextDays = event.target.checked
                      ? [...settings.judoDays, day.value]
                      : settings.judoDays.filter((item) => item !== day.value);
                    setSettings({ ...settings, judoDays: nextDays });
                  }}
                  type="checkbox"
                />
                {day.label}
              </label>
            );
          })}
        </div>

        <p className="mt-5 text-sm font-semibold text-white/55">Jours disponibles pour la muscu</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {weekdays.map((day) => {
            const checked = settings.availableDays.includes(day.value);

            return (
              <label
                className={`flex min-h-12 items-center gap-2 rounded-md border px-3 font-bold ${
                  checked ? "border-sea/40 bg-sea/10 text-sea" : "border-white/8 bg-white/5 text-white/60"
                }`}
                key={day.value}
              >
                <input
                  checked={checked}
                  onChange={(event) => {
                    const nextDays = event.target.checked
                      ? [...settings.availableDays, day.value]
                      : settings.availableDays.filter((item) => item !== day.value);
                    setSettings({ ...settings, availableDays: nextDays.length > 0 ? nextDays : settings.availableDays });
                  }}
                  type="checkbox"
                />
                {day.label}
              </label>
            );
          })}
        </div>

        <label className="mt-4 block">
          <span className="text-sm font-bold text-white/60">Durée préférée des séances</span>
          <select
            className="mt-1 h-12 w-full rounded-md border border-white/10 bg-white/5 px-3 font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
            onChange={(event) =>
              setSettings({ ...settings, sessionDurationPreference: event.target.value as SessionDurationPreference })
            }
            value={settings.sessionDurationPreference}
          >
            {(Object.entries(durationLabels) as Array<[SessionDurationPreference, string]>).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        <label className="mt-4 block">
          <span className="text-sm font-bold text-white/60">Niveau de prudence</span>
          <select
            className="mt-1 h-12 w-full rounded-md border border-white/10 px-3 font-semibold outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
            onChange={(event) => setSettings({ ...settings, cautionLevel: event.target.value as CautionLevel })}
            value={settings.cautionLevel}
          >
            <option value="prudent">Prudent</option>
            <option value="normal">Normal</option>
            <option value="agressif">Agressif</option>
          </select>
        </label>

        <ToggleRow
          checked={settings.aiEnabled}
          label="Activer l'IA coach"
          onChange={(checked) => setSettings({ ...settings, aiEnabled: checked })}
        />
      </section>

      <WeightLogSection
        currentWeightKg={settings.currentWeightKg}
        targetWeightKg={settings.targetWeightKg}
        weightLog={settings.weightLog ?? []}
        onLog={(entry) => {
          const existing = settings.weightLog ?? [];
          const sameDay = existing.find((e) => e.date === entry.date);
          const nextLog = sameDay
            ? existing.map((e) => (e.date === entry.date ? entry : e))
            : [entry, ...existing].slice(0, 30);
          setSettings({ ...settings, weightLog: nextLog, currentWeightKg: entry.kg });
        }}
      />

      <section className="card-dark p-4">
        <h2 className="text-xl font-black text-white">Préférences & contraintes</h2>
        <p className="mt-1 text-sm font-semibold text-white/55">
          Ces listes sont utilisées à la prochaine régénération du programme.
        </p>
        <TextListField
          label="Points de vigilance"
          onChange={(values) => setSettings({ ...settings, watchPoints: values })}
          placeholder="ex. poignet droit, lombaires, genou gauche"
          values={settings.watchPoints}
        />
        <TextListField
          label="Préférences"
          onChange={(values) => setSettings({ ...settings, preferences: values })}
          placeholder="ex. machines, haltères, full body"
          values={settings.preferences}
        />
        <TextListField
          label="Exercices à éviter"
          onChange={(values) => setSettings({ ...settings, avoid: values })}
          placeholder="ex. dips, squat barre, course"
          values={settings.avoid}
        />
      </section>

      <section className="card-dark p-4">
        <h2 className="text-xl font-black text-white">Programme & objectif</h2>
        <p className="mt-1 text-sm font-semibold text-white/55">
          Modifie ton objectif, ta fréquence ou ton équipement pour régénérer un programme adapté.
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <p className="text-sm font-bold text-white/60">Objectif principal</p>
            <select
              className="mt-1 h-12 w-full rounded-md border border-white/10 bg-white/5 px-3 font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
              onChange={(e) => setSettings({ ...settings, primaryGoal: e.target.value as PrimaryGoal })}
              value={settings.primaryGoal ?? "recomposition"}
            >
              {(Object.entries(goalLabels) as Array<[PrimaryGoal, string]>).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-sm font-bold text-white/60">Fréquence (séances/semaine)</p>
            <div className="mt-1 grid grid-cols-5 gap-2">
              {[2, 3, 4, 5, 6].map((freq) => (
                <button
                  className={`h-11 rounded-md border font-black transition ${
                    (settings.weeklyFrequency ?? 4) === freq
                      ? "border-sky/50 bg-sky/10 text-sky"
                      : "border-white/10 bg-white/5 text-white/60"
                  }`}
                  key={freq}
                  onClick={() => setSettings({ ...settings, weeklyFrequency: freq })}
                  type="button"
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-bold text-white/60">Équipement</p>
            <select
              className="mt-1 h-12 w-full rounded-md border border-white/10 bg-white/5 px-3 font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
              onChange={(e) => setSettings({ ...settings, equipment: e.target.value as Equipment })}
              value={settings.equipment ?? "salle-complete"}
            >
              {(Object.entries(equipmentLabels) as Array<[Equipment, string]>).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-sm font-bold text-white/60">Niveau d&apos;expérience</p>
            <select
              className="mt-1 h-12 w-full rounded-md border border-white/10 bg-white/5 px-3 font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
              onChange={(e) => setSettings({ ...settings, experienceLevel: e.target.value as ExperienceLevel })}
              value={settings.experienceLevel ?? "intermediaire"}
            >
              {(Object.entries(experienceLabels) as Array<[ExperienceLevel, string]>).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          className="mt-4 h-12 w-full rounded-md border border-sky/30 bg-sky/10 px-4 font-black text-sky transition hover:bg-sky/20"
          onClick={() => setConfirmRegen(true)}
          type="button"
        >
          Régénérer mon programme
        </button>
        {confirmRegen ? (
          <div className="mt-3 rounded-lg border border-sky/20 bg-sky/10 p-3">
            <p className="text-sm font-black text-sky">
              Cela remplace le programme actuel par un nouveau basé sur tes paramètres ci-dessus. L&apos;historique des séances déjà validées est conservé.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                className="h-11 rounded-md border border-white/10 bg-white/8 px-3 font-black text-white"
                onClick={() => setConfirmRegen(false)}
                type="button"
              >
                Annuler
              </button>
              <button
                className="h-11 rounded-md bg-sky px-3 font-black text-white"
                onClick={() => {
                  regenerateProgram();
                  setConfirmRegen(false);
                }}
                type="button"
              >
                Régénérer
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="card-dark p-4">
        <h2 className="text-xl font-black text-white">Données locales</h2>
        <p className="mt-2 text-sm font-semibold text-white/55">
          {history.length} séance{history.length > 1 ? "s" : ""} enregistrée{history.length > 1 ? "s" : ""}.
        </p>
        <button
          className="mt-4 h-12 w-full rounded-md border border-coral/30 bg-coral/10 px-4 font-black text-coral transition hover:bg-coral hover:text-white"
          onClick={() => setConfirmReset(true)}
          type="button"
        >
          Réinitialiser les données locales
        </button>
        {confirmReset ? (
          <div className="mt-3 rounded-lg border border-coral/20 bg-coral/10 p-3">
            <p className="text-sm font-black text-coral">Cette action efface l&apos;historique et le programme ajusté.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                className="h-11 rounded-md border border-white/10 bg-white/8 px-3 font-black text-white"
                onClick={() => setConfirmReset(false)}
                type="button"
              >
                Annuler
              </button>
              <button
                className="h-11 rounded-md bg-coral px-3 font-black text-white"
                onClick={() => {
                  resetAll();
                  setConfirmReset(false);
                }}
                type="button"
              >
                Confirmer
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function ProfileTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-white/10 p-3">
      <p className="text-xs font-bold text-white/55">{label}</p>
      <p className="mt-1 font-black text-white">{value}</p>
    </div>
  );
}

function NumberField({
  className = "",
  label,
  onChange,
  value
}: {
  className?: string;
  label: string;
  onChange: (value: number) => void;
  value: number;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-bold text-white/60">{label}</span>
      <input
        className="mt-1 h-12 w-full rounded-md border border-white/10 px-3 font-semibold outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
        inputMode="decimal"
        onChange={(event) => onChange(Number(event.target.value))}
        type="number"
        value={value}
      />
    </label>
  );
}

function ToggleRow({
  checked,
  label,
  onChange
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="mt-3 flex min-h-12 items-center justify-between gap-3 rounded-md border border-white/8 bg-white/5 px-3 font-bold text-white">
      <span>{label}</span>
      <input checked={checked} onChange={(event) => onChange(event.target.checked)} type="checkbox" />
    </label>
  );
}

function TextListField({
  label,
  onChange,
  placeholder,
  values
}: {
  label: string;
  onChange: (values: string[]) => void;
  placeholder?: string;
  values: string[];
}) {
  return (
    <label className="mt-4 block">
      <span className="text-sm font-bold text-white/60">{label}</span>
      <textarea
        className="mt-1 min-h-20 w-full resize-none rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
        onChange={(event) => onChange(parseListInput(event.target.value))}
        placeholder={placeholder}
        value={values.join("\n")}
      />
    </label>
  );
}

function parseListInput(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(/[\n,;]+/)
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );
}

function WeightLogSection({
  currentWeightKg,
  onLog,
  targetWeightKg,
  weightLog
}: {
  currentWeightKg: number;
  onLog: (entry: WeightEntry) => void;
  targetWeightKg: number;
  weightLog: WeightEntry[];
}) {
  const [draftKg, setDraftKg] = useState(currentWeightKg);
  const today = new Date().toISOString().slice(0, 10);
  const delta = weightLog.length >= 2
    ? weightLog[0].kg - weightLog[weightLog.length - 1].kg
    : undefined;
  const toGoKg = +(currentWeightKg - targetWeightKg).toFixed(1);

  return (
    <section className="card-dark p-4">
      <h2 className="text-xl font-black text-white">Suivi du poids</h2>

      <div className="mt-4 flex gap-2">
        <input
          className="h-12 flex-1 rounded-md border border-white/10 px-3 text-base font-semibold outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
          inputMode="decimal"
          onChange={(e) => setDraftKg(Number(e.target.value))}
          placeholder="kg aujourd'hui"
          step="0.1"
          type="number"
          value={draftKg}
        />
        <button
          className="h-12 rounded-md bg-sky px-4 font-black text-white transition hover:bg-sky/80"
          onClick={() => onLog({ date: today, kg: draftKg })}
          type="button"
        >
          Enregistrer
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-md bg-white/8 p-3 text-center">
          <p className="text-lg font-black text-white">{currentWeightKg} kg</p>
          <p className="mt-1 text-[10px] font-black uppercase text-white/45">Actuel</p>
        </div>
        <div className={`rounded-md p-3 text-center ${toGoKg > 0 ? "bg-amber/10" : "bg-sea/10"}`}>
          <p className={`text-lg font-black ${toGoKg > 0 ? "text-amber" : "text-sea"}`}>
            {toGoKg > 0 ? `-${toGoKg}` : `+${Math.abs(toGoKg)}`} kg
          </p>
          <p className="mt-1 text-[10px] font-black uppercase text-white/45">Vers objectif</p>
        </div>
      </div>

      {delta !== undefined ? (
        <p className={`mt-3 text-sm font-black ${delta > 0 ? "text-sea" : delta < 0 ? "text-coral" : "text-white/55"}`}>
          {delta > 0 ? `−${delta.toFixed(1)} kg depuis le début du suivi` : delta < 0 ? `+${Math.abs(delta).toFixed(1)} kg depuis le début` : "Poids stable"}
        </p>
      ) : null}

      {weightLog.length > 0 ? (
        <div className="mt-4 space-y-1.5">
          <p className="text-xs font-black uppercase text-white/40">Historique récent</p>
          {weightLog.slice(0, 8).map((entry) => (
            <div className="flex items-center justify-between rounded-md bg-white/5 px-3 py-2" key={entry.date}>
              <span className="text-xs font-semibold text-white/55">
                {new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit" }).format(new Date(entry.date))}
              </span>
              <span className="font-black text-white">{entry.kg} kg</span>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function ProfilesSection({
  activeProfileId,
  onCreate,
  onDelete,
  onRename,
  onSwitch,
  profiles
}: {
  activeProfileId: string;
  onCreate: (name: string, avatar?: string) => Profile;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string, avatar?: string) => void;
  onSwitch: (id: string) => void;
  profiles: Profile[];
}) {
  const [creating, setCreating] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftAvatar, setDraftAvatar] = useState(AVATAR_CHOICES[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editAvatar, setEditAvatar] = useState(AVATAR_CHOICES[0]);

  const submitCreate = () => {
    if (!draftName.trim()) return;
    onCreate(draftName, draftAvatar);
    setDraftName("");
    setDraftAvatar(AVATAR_CHOICES[0]);
    setCreating(false);
  };

  return (
    <section className="card-dark p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-white">Profils</h2>
          <p className="mt-1 text-sm font-semibold text-white/55">
            Chaque profil a son propre programme et historique.
          </p>
        </div>
        {!creating ? (
          <button
            className="h-10 shrink-0 rounded-md bg-sky px-3 text-sm font-black text-white transition hover:bg-sky/80"
            onClick={() => setCreating(true)}
            type="button"
          >
            + Ajouter
          </button>
        ) : null}
      </div>

      <div className="mt-4 space-y-2">
        {profiles.map((profile) => {
          const isActive = profile.id === activeProfileId;
          const isEditing = editingId === profile.id;

          if (isEditing) {
            return (
              <div className="rounded-xl border border-sky/30 bg-sky/5 p-3" key={profile.id}>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{editAvatar}</span>
                  <input
                    className="h-11 flex-1 rounded-md border border-white/10 bg-white/5 px-3 font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Nom du profil"
                    value={editName}
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {AVATAR_CHOICES.map((avatar) => (
                    <button
                      className={`flex size-9 items-center justify-center rounded-md border text-lg transition ${
                        avatar === editAvatar ? "border-sky bg-sky/20" : "border-white/10 bg-white/5 hover:bg-white/10"
                      }`}
                      key={avatar}
                      onClick={() => setEditAvatar(avatar)}
                      type="button"
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    className="h-10 flex-1 rounded-md border border-white/10 bg-white/8 text-sm font-black text-white"
                    onClick={() => setEditingId(null)}
                    type="button"
                  >
                    Annuler
                  </button>
                  <button
                    className="h-10 flex-1 rounded-md bg-sky text-sm font-black text-white"
                    onClick={() => {
                      onRename(profile.id, editName, editAvatar);
                      setEditingId(null);
                    }}
                    type="button"
                  >
                    Enregistrer
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                isActive
                  ? "border-sky/40 bg-sky/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
              key={profile.id}
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-2xl">
                {profile.avatar}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-black text-white">{profile.name}</p>
                {isActive ? (
                  <p className="text-xs font-black uppercase text-sky">Profil actif</p>
                ) : (
                  <p className="text-xs font-semibold text-white/45">Touche pour basculer</p>
                )}
              </div>
              {!isActive ? (
                <button
                  className="h-9 shrink-0 rounded-md bg-sky/15 px-3 text-xs font-black text-sky transition hover:bg-sky/25"
                  onClick={() => onSwitch(profile.id)}
                  type="button"
                >
                  Activer
                </button>
              ) : null}
              <button
                aria-label="Modifier"
                className="flex size-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-white/60 transition hover:bg-white/10"
                onClick={() => {
                  setEditingId(profile.id);
                  setEditName(profile.name);
                  setEditAvatar(profile.avatar);
                }}
                type="button"
              >
                ✎
              </button>
              {profiles.length > 1 ? (
                <button
                  aria-label="Supprimer"
                  className="flex size-9 shrink-0 items-center justify-center rounded-md border border-coral/20 bg-coral/10 text-coral transition hover:bg-coral/20"
                  onClick={() => {
                    if (window.confirm(`Supprimer le profil ${profile.name} ? Cette action est définitive.`)) {
                      onDelete(profile.id);
                    }
                  }}
                  type="button"
                >
                  ✕
                </button>
              ) : null}
            </div>
          );
        })}
      </div>

      {creating ? (
        <div className="mt-4 rounded-xl border border-sky/30 bg-sky/5 p-3">
          <p className="text-sm font-black text-sky">Nouveau profil</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-2xl">{draftAvatar}</span>
            <input
              autoFocus
              className="h-11 flex-1 rounded-md border border-white/10 bg-white/5 px-3 font-semibold text-white outline-none focus:border-sky focus:ring-2 focus:ring-sky/20"
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Prénom"
              value={draftName}
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {AVATAR_CHOICES.map((avatar) => (
              <button
                className={`flex size-9 items-center justify-center rounded-md border text-lg transition ${
                  avatar === draftAvatar ? "border-sky bg-sky/20" : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
                key={avatar}
                onClick={() => setDraftAvatar(avatar)}
                type="button"
              >
                {avatar}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              className="h-10 flex-1 rounded-md border border-white/10 bg-white/8 text-sm font-black text-white"
              onClick={() => {
                setCreating(false);
                setDraftName("");
              }}
              type="button"
            >
              Annuler
            </button>
            <button
              className="h-10 flex-1 rounded-md bg-sky text-sm font-black text-white disabled:opacity-50"
              disabled={!draftName.trim()}
              onClick={submitCreate}
              type="button"
            >
              Créer le profil
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
