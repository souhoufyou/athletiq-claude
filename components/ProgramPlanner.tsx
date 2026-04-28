"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCoachStorage } from "@/lib/storage";
import type { PlannedSession, UserSettings } from "@/types/training";

const weekdayLabels: Record<PlannedSession["weekday"], string> = {
  monday: "Lundi",
  tuesday: "Mardi",
  wednesday: "Mercredi",
  thursday: "Jeudi",
  friday: "Vendredi",
  saturday: "Samedi",
  sunday: "Dimanche"
};

export function ProgramPlanner() {
  const { currentProgram, isReady, settings, startSession, todaySession } = useCoachStorage();
  const [selectedId, setSelectedId] = useState(todaySession.id);
  const router = useRouter();
  const selectedSession = useMemo(
    () => currentProgram.find((session) => session.id === selectedId) ?? todaySession,
    [currentProgram, selectedId, todaySession]
  );

  if (!isReady) {
    return <div className="rounded-lg bg-white p-5 font-bold shadow-soft">Chargement...</div>;
  }

  const startSelectedSession = (session: PlannedSession) => {
    startSession(session);
    router.push("/seance");
  };
  const todayExternalSports = getExternalSportsForDay(todaySession, settings);
  const selectedExternalSports = getExternalSportsForDay(selectedSession, settings);

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl border border-white/10 premium-gradient p-5 text-white shadow-soft">
        <p className="text-sm font-black uppercase text-sky">Séance du jour</p>
        <h2 className="mt-1 text-3xl font-black leading-tight">{todaySession.title}</h2>
        <p className="mt-2 text-sm font-semibold text-white/70">{todaySession.focus}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <HeroTile label="Exercices" value={String(todaySession.exercises.length)} />
          <HeroTile label="Durée" value={todaySession.duration} />
          <HeroTile label="Sport" value={todayExternalSports.length ? todayExternalSports.join(" + ") : "Non"} />
        </div>
        <div className="mt-4 rounded-lg bg-white/10 p-3">
          <p className="text-xs font-black uppercase text-white/60">Premier exercice</p>
          <p className="mt-1 text-xl font-black">
            {todaySession.exercises[0]?.name ?? "Repos"}
            {todaySession.exercises[0]?.plannedLoad ? ` - ${todaySession.exercises[0].plannedLoad}` : ""}
          </p>
          <p className="mt-1 text-sm font-semibold text-white/70">{todaySession.exercises[0]?.target}</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            className="h-12 rounded-md border border-white/15 bg-white/10 px-3 font-black text-white"
            onClick={() => setSelectedId(todaySession.id)}
            type="button"
          >
            Voir détail
          </button>
          <button
            className="h-12 rounded-md bg-coral px-3 font-black text-white shadow-sm"
            onClick={() => startSelectedSession(todaySession)}
            type="button"
          >
            Commencer
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-sm font-black uppercase text-white/40">Vue semaine</p>
          <h2 className="mt-1 text-2xl font-black text-white">Planning complet</h2>
        </div>
        {currentProgram.map((session) => (
          <ProgramDayCard
            isSelected={session.id === selectedSession.id}
            isToday={session.id === todaySession.id}
            key={session.id}
            onSelect={() => setSelectedId(session.id)}
            session={session}
            externalSports={getExternalSportsForDay(session, settings)}
          />
        ))}
      </section>

      <SessionDetailCard
        externalSports={selectedExternalSports}
        onStart={() => startSelectedSession(selectedSession)}
        session={selectedSession}
      />
    </div>
  );
}

function ProgramDayCard({
  externalSports,
  isSelected,
  isToday,
  onSelect,
  session
}: {
  externalSports: string[];
  isSelected: boolean;
  isToday: boolean;
  onSelect: () => void;
  session: PlannedSession;
}) {
  const main = session.exercises[0];

  return (
    <article className={`rounded-xl border p-4 shadow-soft ${isSelected ? "border-sky/50 bg-sky/5" : "card-dark border-white/10"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge tone={isToday ? "info" : "muted"}>{isToday ? "Aujourd'hui" : weekdayLabels[session.weekday]}</Badge>
            <Badge tone={session.intensity === "Soutenue" ? "force" : session.intensity === "Légère" ? "calm" : "info"}>
              {session.intensity}
            </Badge>
            {externalSports.map((sport) => <Badge key={sport} tone="warn">{sport}</Badge>)}
            {isCardioSession(session) ? <Badge tone="info">Cardio</Badge> : null}
            {session.weekday === "sunday" ? <Badge tone="calm">Repos actif</Badge> : null}
          </div>
          <h3 className="mt-3 text-xl font-black leading-tight text-white">{weekdayLabels[session.weekday]} : {session.title}</h3>
          <p className="mt-1 text-sm font-semibold text-white/60">{session.focus}</p>
        </div>
        <span className="shrink-0 rounded-md bg-white/8 px-3 py-2 text-sm font-black text-white">{session.duration}</span>
      </div>

      {main ? (
        <div className="mt-3 rounded-lg bg-white/8 p-3">
          <p className="text-xs font-black uppercase text-white/40">Mise en avant</p>
          <p className="mt-1 font-black text-white">
            {main.name}
            {main.plannedLoad ? ` — ${main.plannedLoad}` : ""}
          </p>
          <p className="mt-1 text-sm font-bold text-white/55">{main.target} · repos {main.rest}</p>
        </div>
      ) : null}

      <button
        className="mt-3 h-12 w-full rounded-md border border-sky/20 bg-sky/10 px-4 font-black text-sky"
        onClick={onSelect}
        type="button"
      >
        Voir détail
      </button>
    </article>
  );
}

function SessionDetailCard({
  externalSports,
  onStart,
  session
}: {
  externalSports: string[];
  onStart: () => void;
  session: PlannedSession;
}) {
  return (
    <section className="card-dark p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase text-sky">Détail séance</p>
          <h2 className="mt-1 text-2xl font-black leading-tight text-white">{session.title}</h2>
          <p className="mt-1 text-sm font-semibold text-white/60">{session.focus}</p>
        </div>
        <span className="rounded-md bg-white/8 px-3 py-2 text-sm font-black text-white">{session.duration}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Badge tone="info">{weekdayLabels[session.weekday]}</Badge>
        <Badge tone={session.intensity === "Soutenue" ? "force" : session.intensity === "Légère" ? "calm" : "info"}>
          {session.intensity}
        </Badge>
        {externalSports.map((sport) => <Badge key={sport} tone="warn">{sport}</Badge>)}
      </div>

      {session.notes?.length ? (
        <div className="mt-4 rounded-lg bg-amber/10 p-3">
          {session.notes.map((note) => (
            <p className="text-sm font-black text-amber" key={note}>{note}</p>
          ))}
        </div>
      ) : null}

      <div className="mt-4 space-y-3">
        {session.exercises.map((exercise, index) => (
          <article className="rounded-lg border border-white/8 bg-white/5 p-3" key={exercise.id}>
            <div className="flex items-start gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sky/10 text-sm font-black text-sky">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-black leading-tight text-white">{exercise.name}</h3>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <MiniStat label="Cible" value={exercise.target} />
                  <MiniStat label="Charge" value={exercise.plannedLoad ?? "Libre"} />
                  <MiniStat label="Repos" value={exercise.rest} />
                </div>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-white/55">{exercise.cue}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <button
        className="mt-4 h-14 w-full rounded-md bg-coral px-4 text-base font-black text-white shadow-soft"
        onClick={onStart}
        type="button"
      >
        Commencer cette séance
      </button>
    </section>
  );
}

function HeroTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-white/10 p-3 text-center">
      <p className="text-lg font-black leading-tight">{value}</p>
      <p className="mt-1 text-[11px] font-black uppercase text-white/60">{label}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-white/8 p-2">
      <p className="text-[10px] font-black uppercase text-white/40">{label}</p>
      <p className="mt-1 text-xs font-black leading-tight text-white">{value}</p>
    </div>
  );
}

function Badge({ children, tone }: { children: string; tone: "calm" | "force" | "info" | "muted" | "warn" }) {
  const toneClass = {
    calm: "bg-sea/10 text-sea",
    force: "bg-coral/10 text-coral",
    info: "bg-sky/10 text-sky",
    muted: "bg-white/8 text-white/55",
    warn: "bg-amber/10 text-amber"
  }[tone];

  return <span className={`rounded-md px-2 py-1 text-xs font-black ${toneClass}`}>{children}</span>;
}

function getExternalSportsForDay(session: PlannedSession, settings: UserSettings): string[] {
  const names = settings.externalSports
    .filter((sport) => sport.days.includes(session.weekday))
    .map((sport) => sport.name);

  if (names.length === 0 && settings.judoDays.includes(session.weekday)) {
    return ["Sport externe"];
  }

  return names;
}

function isCardioSession(session: PlannedSession) {
  return /cardio|tapis|marche|rameur|stairmaster|intervalles|zone 2/i.test(
    `${session.title} ${session.focus} ${session.exercises.map((exercise) => exercise.name).join(" ")}`
  );
}
