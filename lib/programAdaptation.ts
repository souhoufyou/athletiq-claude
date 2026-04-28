import type {
  CompletedSession,
  Exercise,
  PlannedSession,
  ProgressionDecision,
  UserSettings
} from "@/types/training";

type AdaptationPressure = "easy" | "hard" | "pain" | "normal";

/**
 * Applies session feedback beyond the exercise just completed.
 * This is intentionally conservative: it adjusts the next exposure, not the whole mesocycle.
 */
export function adaptProgramAfterSession(
  program: PlannedSession[],
  completed: CompletedSession,
  settings: UserSettings
): PlannedSession[] {
  if (program.length === 0) return program;

  const completedIndex = program.findIndex((session) => session.id === completed.sessionId);
  if (completedIndex < 0) return program;

  const pressure = getAdaptationPressure(completed);
  const nextIndex = (completedIndex + 1) % program.length;
  const replacementByExercise = getReplacementByExercise(completed);
  const painExerciseIds = new Set(
    Object.values(completed.logs)
      .filter((log) => log.status === "pain")
      .map((log) => log.exerciseId)
  );

  if (pressure === "normal" && replacementByExercise.size === 0 && painExerciseIds.size === 0) {
    return program;
  }

  return program.map((session, index) => {
    const isNextSession = index === nextIndex;
    const notes = new Set(session.notes ?? []);
    let intensity = session.intensity;

    if (isNextSession) {
      if (pressure === "hard") {
        intensity = stepDownIntensity(intensity);
        notes.add("Adaptation automatique: derniere seance trop dure, volume reduit sur cette seance.");
      }

      if (pressure === "pain") {
        intensity = stepDownIntensity(intensity);
        notes.add("Adaptation automatique: douleur signalee, intensite reduite et variantes plus stables.");
      }

      if (pressure === "easy" && settings.cautionLevel !== "prudent") {
        notes.add("Adaptation automatique: derniere seance facile, progression possible si les sensations restent bonnes.");
      }
    }

    const exercises = session.exercises.map((exercise) => {
      const replacement = replacementByExercise.get(exercise.id);
      const samePainExercise = painExerciseIds.has(exercise.id);

      if (replacement) {
        notes.add(`Remplacement propose pour ${exercise.name}: ${replacement}`);
        return applyReplacementSuggestion(exercise, replacement);
      }

      if (samePainExercise) {
        notes.add(`Vigilance douleur sur ${exercise.name}: charge et amplitude a controler.`);
        return lowerExerciseStress(exercise, 10);
      }

      if (isNextSession && (pressure === "hard" || pressure === "pain")) {
        return lowerExerciseStress(exercise, pressure === "pain" ? 10 : 5);
      }

      return exercise;
    });

    return {
      ...session,
      intensity,
      notes: notes.size > 0 ? Array.from(notes) : undefined,
      exercises
    };
  });
}

function getAdaptationPressure(completed: CompletedSession): AdaptationPressure {
  const logs = Object.values(completed.logs);
  const painCount = logs.filter((log) => log.status === "pain").length;
  const hardCount = logs.filter((log) => log.status === "hard").length;
  const easyCount = logs.filter((log) => log.status === "easy").length;
  const doneCount = logs.filter((log) => log.status && log.status !== "skipped").length;
  const feedback = completed.feedback;

  if (painCount > 0 || feedback.globalPain >= 4 || feedback.breath === "vertige" || feedback.breath === "oppression") {
    return "pain";
  }

  if (hardCount >= 2 || feedback.difficulty >= 8 || feedback.energy <= 3) {
    return "hard";
  }

  if (doneCount > 0 && easyCount >= Math.ceil(doneCount * 0.75) && feedback.difficulty <= 4 && feedback.energy >= 7) {
    return "easy";
  }

  return "normal";
}

function getReplacementByExercise(completed: CompletedSession): Map<string, string> {
  const replacements = new Map<string, string>();

  Object.entries(completed.progressions ?? {}).forEach(([exerciseId, progression]) => {
    const shouldReplace: ProgressionDecision[] = ["remplacer", "alerte"];

    if (progression.replacementSuggestion && shouldReplace.includes(progression.decision)) {
      replacements.set(exerciseId, progression.replacementSuggestion);
    }
  });

  return replacements;
}

function applyReplacementSuggestion(exercise: Exercise, replacementSuggestion: string): Exercise {
  return {
    ...lowerExerciseStress(exercise, 10),
    name: `Alternative: ${shortenSuggestion(replacementSuggestion)}`,
    cue: `Remplacement recommande suite au retour de seance: ${replacementSuggestion}`
  };
}

function lowerExerciseStress(exercise: Exercise, percent: number): Exercise {
  return {
    ...exercise,
    target: reduceTarget(exercise.target),
    plannedLoad: reduceLoad(exercise.plannedLoad, percent),
    rest: increaseRest(exercise.rest)
  };
}

function reduceTarget(target: string): string {
  const setMatch = target.match(/^(\d+)(?:-(\d+))?\s*x\s*(.+)$/i);
  if (setMatch) {
    const low = Math.max(1, Number(setMatch[1]) - 1);
    const high = setMatch[2] ? Math.max(low, Number(setMatch[2]) - 1) : undefined;
    return `${high ? `${low}-${high}` : low} x ${setMatch[3]}`.trim();
  }

  const minutesMatch = target.match(/(\d+)(?:\s*-\s*(\d+))?\s*min/i);
  if (minutesMatch) {
    const high = Number(minutesMatch[2] ?? minutesMatch[1]);
    return `${Math.max(10, high - 5)} min facile`;
  }

  return `${target}, volume reduit`;
}

function reduceLoad(load: string | undefined, percent: number): string | undefined {
  if (!load) return load;
  const match = load.match(/(\d+(?:[,.]\d+)?)\s*kg/i);
  if (!match) return load;

  const value = Number(match[1].replace(",", "."));
  if (!Number.isFinite(value)) return load;

  const next = Math.max(0, Math.round((value * (1 - percent / 100)) * 2) / 2);
  return load.replace(match[0], `${formatNumber(next)} kg`);
}

function increaseRest(rest: string): string {
  const seconds = rest.match(/(\d+)\s*s/i);
  if (seconds) {
    return rest.replace(seconds[0], `${Number(seconds[1]) + 15} s`);
  }

  const minutes = rest.match(/(\d+)\s*min/i);
  if (minutes) {
    return rest;
  }

  return rest;
}

function stepDownIntensity(intensity: PlannedSession["intensity"]): PlannedSession["intensity"] {
  if (intensity === "Soutenue") return "Modérée";
  if (intensity === "Modérée") return "Légère";
  return intensity;
}

function shortenSuggestion(value: string): string {
  return value.split(/[.;]/)[0].trim();
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
}
