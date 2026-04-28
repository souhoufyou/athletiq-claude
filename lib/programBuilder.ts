import { EXERCISE_LIBRARY, type LibraryExercise } from "@/lib/exerciseLibrary";
import type {
  Equipment,
  Exercise,
  ExperienceLevel,
  MovementPattern,
  PlannedSession,
  PrimaryGoal,
  SessionDurationPreference,
  UserSettings,
  Weekday
} from "@/types/training";

type SessionTemplate = {
  key: string;
  title: string;
  focus: string;
  intensity: "Légère" | "Modérée" | "Soutenue";
  duration: string;
  notes?: string[];
  patterns: MovementPattern[];
};

type BuildContext = {
  desiredFrequency: number;
  effectiveFrequency: number;
  equipment: Equipment;
  experience: ExperienceLevel;
  goal: PrimaryGoal;
  settings: UserSettings;
  availableDays: Weekday[];
  externalBusyDays: Weekday[];
  highExternalDays: Weekday[];
  avoidTokens: string[];
  lowerStress: boolean;
  durationPreference: SessionDurationPreference;
};

const WEEKDAY_LABEL: Record<Weekday, string> = {
  monday: "Lundi",
  tuesday: "Mardi",
  wednesday: "Mercredi",
  thursday: "Jeudi",
  friday: "Vendredi",
  saturday: "Samedi",
  sunday: "Dimanche"
};

const ALL_WEEKDAYS: Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

const PREFERRED_WEEKDAY_ORDER: Weekday[] = ["monday", "tuesday", "thursday", "friday", "wednesday", "saturday", "sunday"];

// Each goal has up to 6 distinct sessions; fewer days = first N picked.
const GOAL_TEMPLATES: Record<PrimaryGoal, SessionTemplate[]> = {
  "prise-masse": [
    {
      key: "push",
      title: "Push",
      focus: "Pectoraux, épaules, triceps",
      intensity: "Soutenue",
      duration: "60-75 min",
      patterns: ["chest-compound", "shoulders-compound", "chest-isolation", "shoulders-lateral", "arms-triceps"]
    },
    {
      key: "pull",
      title: "Pull",
      focus: "Dos, biceps",
      intensity: "Soutenue",
      duration: "60-75 min",
      patterns: ["back-vertical", "back-horizontal", "back-horizontal", "shoulders-rear", "arms-biceps"]
    },
    {
      key: "legs",
      title: "Legs",
      focus: "Jambes complètes",
      intensity: "Soutenue",
      duration: "60-75 min",
      patterns: ["legs-quad", "legs-hinge", "legs-quad", "legs-calf", "core"]
    },
    {
      key: "upper-vol",
      title: "Upper volume",
      focus: "Volume haut du corps",
      intensity: "Modérée",
      duration: "55-65 min",
      patterns: ["chest-isolation", "back-horizontal", "shoulders-lateral", "arms-biceps", "arms-triceps"]
    },
    {
      key: "lower-vol",
      title: "Lower volume",
      focus: "Volume bas du corps",
      intensity: "Modérée",
      duration: "55-65 min",
      patterns: ["legs-hinge", "legs-quad", "legs-calf", "core", "mobility"]
    },
    {
      key: "recovery",
      title: "Cardio léger + mobilité",
      focus: "Récupération active",
      intensity: "Légère",
      duration: "30-45 min",
      patterns: ["cardio-steady", "mobility", "core"]
    }
  ],
  "perte-gras": [
    {
      key: "fullbody-A",
      title: "Full body A",
      focus: "Force + finisseur cardio",
      intensity: "Soutenue",
      duration: "55-65 min",
      patterns: ["chest-compound", "back-vertical", "legs-quad", "core", "cardio-steady"]
    },
    {
      key: "cardio-hiit",
      title: "Cardio HIIT",
      focus: "Brûle calorique + cœur",
      intensity: "Soutenue",
      duration: "30-40 min",
      patterns: ["cardio-hiit", "core", "mobility"]
    },
    {
      key: "fullbody-B",
      title: "Full body B",
      focus: "Force + finisseur cardio",
      intensity: "Soutenue",
      duration: "55-65 min",
      patterns: ["shoulders-compound", "back-horizontal", "legs-hinge", "core", "cardio-steady"]
    },
    {
      key: "cardio-steady",
      title: "Cardio steady-state",
      focus: "Zone 2 longue",
      intensity: "Modérée",
      duration: "40-50 min",
      patterns: ["cardio-steady", "mobility"]
    },
    {
      key: "fullbody-C",
      title: "Full body C",
      focus: "Mix puissance + cardio",
      intensity: "Soutenue",
      duration: "55-65 min",
      patterns: ["fullbody", "legs-quad", "back-horizontal", "core", "cardio-hiit"]
    },
    {
      key: "mobility",
      title: "Mobilité + abdos",
      focus: "Récupération active",
      intensity: "Légère",
      duration: "25-35 min",
      patterns: ["mobility", "core", "mobility"]
    }
  ],
  recomposition: [
    {
      key: "upper-strength",
      title: "Haut du corps force",
      focus: "Pectoraux, dos, épaules",
      intensity: "Soutenue",
      duration: "55-65 min",
      patterns: ["chest-compound", "back-vertical", "shoulders-compound", "back-horizontal", "arms-triceps"]
    },
    {
      key: "lower-strength",
      title: "Bas du corps force",
      focus: "Jambes + tronc",
      intensity: "Soutenue",
      duration: "55-65 min",
      patterns: ["legs-quad", "legs-hinge", "legs-calf", "core", "cardio-steady"]
    },
    {
      key: "upper-volume",
      title: "Haut du corps volume",
      focus: "Volume + accessoires",
      intensity: "Modérée",
      duration: "55-65 min",
      patterns: ["back-horizontal", "chest-isolation", "shoulders-lateral", "arms-biceps", "arms-triceps"]
    },
    {
      key: "cardio",
      title: "Cardio + abdos",
      focus: "Brûle calorique modérée",
      intensity: "Modérée",
      duration: "35-45 min",
      patterns: ["cardio-steady", "core", "mobility"]
    },
    {
      key: "fullbody-mobility",
      title: "Full body + mobilité",
      focus: "Mix complet",
      intensity: "Modérée",
      duration: "45-55 min",
      patterns: ["fullbody", "core", "mobility"]
    },
    {
      key: "active-recovery",
      title: "Récupération active",
      focus: "Mobilité + marche",
      intensity: "Légère",
      duration: "25-35 min",
      patterns: ["mobility", "cardio-steady"]
    }
  ],
  performance: [
    {
      key: "strength-A",
      title: "Force A",
      focus: "Push lourd",
      intensity: "Soutenue",
      duration: "60-75 min",
      patterns: ["chest-compound", "shoulders-compound", "legs-quad", "core"]
    },
    {
      key: "strength-B",
      title: "Force B",
      focus: "Pull + posterior chain",
      intensity: "Soutenue",
      duration: "60-75 min",
      patterns: ["back-vertical", "back-horizontal", "legs-hinge", "core"]
    },
    {
      key: "strength-C",
      title: "Force C",
      focus: "Volume compound",
      intensity: "Modérée",
      duration: "55-65 min",
      patterns: ["chest-compound", "back-horizontal", "legs-quad", "core"]
    },
    {
      key: "conditioning",
      title: "Conditionnement",
      focus: "Explosivité + cardio",
      intensity: "Soutenue",
      duration: "30-40 min",
      patterns: ["cardio-hiit", "fullbody", "core"]
    },
    {
      key: "mobility",
      title: "Mobilité + accessoires",
      focus: "Souplesse + équilibre",
      intensity: "Légère",
      duration: "30-40 min",
      patterns: ["mobility", "shoulders-rear", "core"]
    },
    {
      key: "active-recovery",
      title: "Récupération active",
      focus: "Cardio léger",
      intensity: "Légère",
      duration: "25-35 min",
      patterns: ["cardio-steady", "mobility"]
    }
  ],
  sante: [
    {
      key: "fullbody",
      title: "Full body santé",
      focus: "Mouvement complet",
      intensity: "Modérée",
      duration: "40-50 min",
      patterns: ["fullbody", "legs-quad", "back-horizontal", "core", "mobility"]
    },
    {
      key: "cardio-mobility",
      title: "Cardio + mobilité",
      focus: "Bouger mieux",
      intensity: "Légère",
      duration: "30-40 min",
      patterns: ["cardio-steady", "mobility", "mobility"]
    },
    {
      key: "fullbody-light",
      title: "Full body léger",
      focus: "Renforcement doux",
      intensity: "Légère",
      duration: "35-45 min",
      patterns: ["chest-compound", "back-vertical", "legs-quad", "core", "mobility"]
    },
    {
      key: "mobility",
      title: "Mobilité + posture",
      focus: "Articulations + tronc",
      intensity: "Légère",
      duration: "25-35 min",
      patterns: ["mobility", "shoulders-rear", "core", "mobility"]
    }
  ]
};

function pickExercise(
  pattern: MovementPattern,
  equipment: Equipment,
  sessionExcludeIds: Set<string>,
  avoidTokens: string[]
): LibraryExercise | undefined {
  // Prefer exact equipment match, exclude already-used in this session, exclude avoid list.
  const matches = (ex: LibraryExercise) =>
    ex.pattern === pattern &&
    !sessionExcludeIds.has(ex.id) &&
    !shouldAvoidExercise(ex, avoidTokens);

  const exact = EXERCISE_LIBRARY.find((ex) => matches(ex) && ex.equipment.includes(equipment));
  if (exact) return exact;
  // Fallback: ignore equipment constraint
  return EXERCISE_LIBRARY.find(matches);
}

function chooseWeekdays(frequency: number, availableDays: Weekday[], externalBusyDays: Weekday[]): Weekday[] {
  const available = normalizeWeekdays(availableDays, ALL_WEEKDAYS);
  const blocked = new Set(externalBusyDays);
  const orderedAvailable = PREFERRED_WEEKDAY_ORDER.filter((day) => available.includes(day));
  const free = orderedAvailable.filter((day) => !blocked.has(day));

  if (free.length >= frequency) return free.slice(0, frequency);

  const fallback = [
    ...free,
    ...orderedAvailable.filter((day) => blocked.has(day))
  ];

  return fallback.slice(0, Math.max(1, Math.min(frequency, fallback.length)));
}

function adjustForExperience(target: string, level: ExperienceLevel): string {
  if (level === "debutant") {
    // Reduce sets by 1 and reps to lower bound
    return target.replace(/^(\d+)\s*x\s*(.+)$/, (_, sets) => {
      const next = Math.max(2, Number(sets) - 1);
      return `${next} x ${target.split("x")[1]?.trim() ?? ""}`.trim();
    });
  }
  return target;
}

function adjustTargetForContext(target: string, exercise: LibraryExercise, weekday: Weekday, ctx: BuildContext): string {
  let next = adjustForExperience(target, ctx.experience);
  const shouldReduce =
    ctx.lowerStress ||
    ctx.highExternalDays.includes(weekday) ||
    (ctx.durationPreference === "short" && !exercise.isCompound);

  if (shouldReduce) {
    next = reduceSetCount(next);
  }

  return next;
}

function adjustNotes(goal: PrimaryGoal, weekday: Weekday, ctx: BuildContext): string[] | undefined {
  const notes: string[] = [];
  const sportsToday = ctx.settings.externalSports.filter((sport) => sport.days.includes(weekday));

  if (sportsToday.length > 0) {
    notes.push(`${sportsToday.map((sport) => sport.name).join(" + ")} le meme jour: garde 1-2 reps en reserve.`);
  } else if (ctx.settings.judoDays.includes(weekday)) {
    notes.push("Sport le soir: garde 1-2 reps en reserve sur les accessoires.");
  }

  if (goal === "perte-gras") {
    notes.push("Hydrate-toi bien et garde un bon tempo entre les series.");
  }

  if (ctx.lowerStress) {
    notes.push("Recuperation limitee: volume et intensite abaisses pour consolider.");
  }

  if (ctx.effectiveFrequency < ctx.desiredFrequency) {
    notes.push(`Frequence adaptee a tes jours disponibles: ${ctx.effectiveFrequency}/${ctx.desiredFrequency} seances.`);
  }

  const constraintNotes = ctx.settings.constraints
    .filter((constraint) => constraint.severity !== "info")
    .slice(0, 2)
    .map((constraint) => `Vigilance: ${constraint.label}`);

  notes.push(...constraintNotes);

  return notes.length > 0 ? notes : undefined;
}

/**
 * Build a personalized weekly program from user settings.
 * Falls back to sensible defaults if optional fields are missing.
 */
export function buildProgram(settings: UserSettings): PlannedSession[] {
  const goal: PrimaryGoal = settings.primaryGoal ?? "recomposition";
  const equipment: Equipment = settings.equipment ?? "salle-complete";
  const experience: ExperienceLevel = settings.experienceLevel ?? "intermediaire";
  const desiredFrequency = clamp(settings.weeklyFrequency ?? 4, 1, 6);
  const availableDays = normalizeWeekdays(settings.availableDays, ALL_WEEKDAYS);
  const externalBusyDays = getExternalBusyDays(settings);
  const effectiveFrequency = Math.max(1, Math.min(desiredFrequency, availableDays.length, GOAL_TEMPLATES[goal].length));
  const avoidTokens = buildAvoidTokens(settings);
  const durationPreference = settings.sessionDurationPreference ?? "standard";
  const lowerStress =
    settings.cautionLevel === "prudent" ||
    settings.recoveryProfile === "poor" ||
    settings.recoveryProfile === "irregular";
  const ctx: BuildContext = {
    desiredFrequency,
    effectiveFrequency,
    equipment,
    experience,
    goal,
    settings,
    availableDays,
    externalBusyDays,
    highExternalDays: getHighExternalDays(settings),
    avoidTokens,
    lowerStress,
    durationPreference
  };

  const templates = GOAL_TEMPLATES[goal].slice(0, effectiveFrequency);
  const weekdays = chooseWeekdays(effectiveFrequency, availableDays, externalBusyDays);

  return templates.map((template, idx) => {
    const weekday = weekdays[idx] ?? weekdays[weekdays.length - 1];
    const patterns = adjustPatternsForDuration(template.patterns, durationPreference);
    const sessionExclude = new Set<string>();
    const exercises: Exercise[] = [];

    for (const pattern of patterns) {
      const lib = pickExercise(pattern, equipment, sessionExclude, avoidTokens);
      if (!lib) continue;
      sessionExclude.add(lib.id);
      exercises.push({
        id: lib.id,
        name: lib.name,
        target: adjustTargetForContext(lib.target, lib, weekday, ctx),
        plannedLoad: inferPlannedLoad(lib, ctx),
        rest: lib.rest,
        cue: lib.cue,
        muscleGroups: lib.muscleGroups,
        classification: lib.classification
      });
    }

    const notes = adjustNotes(goal, weekday, ctx) ?? template.notes;

    return {
      id: `gen-${goal}-${template.key}`,
      weekday,
      title: template.title,
      focus: template.focus,
      duration: adjustDuration(template.duration, durationPreference),
      intensity: adjustIntensity(template.intensity, weekday, ctx),
      scheduleLabel: WEEKDAY_LABEL[weekday],
      notes,
      exercises
    };
  });
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function normalizeWeekdays(value: Weekday[] | undefined, fallback: Weekday[]): Weekday[] {
  if (!value || value.length === 0) return fallback;
  const valid = value.filter((day) => ALL_WEEKDAYS.includes(day));
  return Array.from(new Set(valid));
}

function getExternalBusyDays(settings: UserSettings): Weekday[] {
  const days = [
    ...(settings.judoDays ?? []),
    ...settings.externalSports
      .filter((sport) => sport.intensity !== "low")
      .flatMap((sport) => sport.days)
  ];

  return Array.from(new Set(days));
}

function getHighExternalDays(settings: UserSettings): Weekday[] {
  const days = settings.externalSports
    .filter((sport) => sport.intensity === "high")
    .flatMap((sport) => sport.days);

  return Array.from(new Set(days));
}

function buildAvoidTokens(settings: UserSettings): string[] {
  const raw = [
    ...settings.avoid,
    ...settings.constraints
      .filter((constraint) => constraint.severity === "avoid")
      .map((constraint) => constraint.label)
  ];

  return Array.from(new Set(raw.map(normalizeForMatch).filter((item) => item.length >= 3)));
}

function shouldAvoidExercise(exercise: LibraryExercise, avoidTokens: string[]): boolean {
  if (avoidTokens.length === 0) return false;
  const haystack = normalizeForMatch(`${exercise.id} ${exercise.name} ${exercise.pattern}`);
  return avoidTokens.some((token) => haystack.includes(token.replace(/^eviter\s*:?\s*/, "")));
}

function adjustPatternsForDuration(
  patterns: MovementPattern[],
  preference: SessionDurationPreference
): MovementPattern[] {
  if (preference === "short") {
    return patterns.slice(0, Math.min(3, patterns.length));
  }

  if (preference === "long" && patterns.length < 6) {
    const additions: MovementPattern[] = ["core", "mobility"];
    const next = [...patterns];
    for (const addition of additions) {
      if (next.length >= 6) break;
      next.push(addition);
    }
    return next;
  }

  return patterns;
}

function adjustDuration(duration: string, preference: SessionDurationPreference): string {
  if (preference === "short") return "35-45 min";
  if (preference === "long") return "70-85 min";
  return duration;
}

function adjustIntensity(
  intensity: PlannedSession["intensity"],
  weekday: Weekday,
  ctx: BuildContext
): PlannedSession["intensity"] {
  if (ctx.lowerStress || ctx.highExternalDays.includes(weekday)) {
    return stepDownIntensity(intensity);
  }

  return intensity;
}

function stepDownIntensity(intensity: PlannedSession["intensity"]): PlannedSession["intensity"] {
  if (intensity === "Soutenue") return "Modérée";
  if (intensity === "Modérée") return "Légère";
  return intensity;
}

function reduceSetCount(target: string): string {
  return target.replace(/^(\d+)(?:-(\d+))?\s*x\s*(.+)$/i, (_, low, high, rest) => {
    const nextLow = Math.max(1, Number(low) - 1);
    const nextHigh = high ? Math.max(nextLow, Number(high) - 1) : undefined;
    return `${nextHigh ? `${nextLow}-${nextHigh}` : nextLow} x ${rest}`.trim();
  });
}

function inferPlannedLoad(exercise: LibraryExercise, ctx: BuildContext): string | undefined {
  if (!exercise.isCompound || exercise.classification === "cardio" || exercise.classification === "mobilite") {
    return exercise.plannedLoad;
  }

  if (/amrap|sec|min/i.test(exercise.target) || exercise.equipment.every((item) => item === "poids-corps")) {
    return exercise.plannedLoad;
  }

  const oneRepMax = getDeclaredReferenceKg(exercise.pattern, ctx.settings)
    ?? inferBaselineOneRepMaxKg(exercise.pattern, ctx);

  if (!oneRepMax) return exercise.plannedLoad;

  const baseRatio = exercise.classification === "force" ? 0.72 : 0.62;
  const experienceAdjustment = ctx.experience === "debutant" ? -0.07 : ctx.experience === "avance" ? 0.04 : 0;
  const stressAdjustment = ctx.lowerStress ? -0.05 : 0;
  const loadKg = roundToNearest(oneRepMax * Math.max(0.45, baseRatio + experienceAdjustment + stressAdjustment), 2.5);

  return loadKg >= 5 ? `${formatNumber(loadKg)} kg` : exercise.plannedLoad;
}

function getDeclaredReferenceKg(pattern: MovementPattern, settings: UserSettings): number | undefined {
  if (pattern === "chest-compound" && settings.benchOneRepMaxKg > 0) {
    return settings.benchOneRepMaxKg;
  }

  const keywords = getReferenceKeywords(pattern);
  if (keywords.length === 0) return undefined;

  const reference = settings.strengthReferences.find((item) => {
    const lift = normalizeForMatch(item.lift);
    return keywords.some((keyword) => lift.includes(keyword));
  });

  return reference?.estimatedOneRepMaxKg;
}

function getReferenceKeywords(pattern: MovementPattern): string[] {
  if (pattern === "chest-compound") return ["developpe couche", "bench"];
  if (pattern === "legs-quad") return ["squat", "presse", "leg"];
  if (pattern === "back-horizontal" || pattern === "back-vertical") return ["tirage", "rowing", "traction", "pull"];
  if (pattern === "legs-hinge") return ["hip thrust", "souleve", "hinge", "rdl"];
  if (pattern === "shoulders-compound") return ["developpe militaire", "developpe epaules", "shoulder"];
  return [];
}

function inferBaselineOneRepMaxKg(pattern: MovementPattern, ctx: BuildContext): number | undefined {
  const bodyweight = ctx.settings.currentWeightKg;
  if (!bodyweight || bodyweight <= 0) return undefined;

  const ratios = getBaselineRatios(ctx.settings.sex);
  const baseRatio = ratios[pattern];
  if (!baseRatio) return undefined;

  const experienceMultiplier = ctx.experience === "debutant" ? 0.78 : ctx.experience === "avance" ? 1.18 : 1;
  return bodyweight * baseRatio * experienceMultiplier;
}

function getBaselineRatios(sex: UserSettings["sex"]): Partial<Record<MovementPattern, number>> {
  if (sex === "male") {
    return {
      "chest-compound": 0.72,
      "legs-quad": 1.25,
      "back-horizontal": 0.72,
      "back-vertical": 0.62,
      "legs-hinge": 1.05,
      "shoulders-compound": 0.45
    };
  }

  if (sex === "female") {
    return {
      "chest-compound": 0.43,
      "legs-quad": 1,
      "back-horizontal": 0.52,
      "back-vertical": 0.45,
      "legs-hinge": 0.82,
      "shoulders-compound": 0.3
    };
  }

  return {
    "chest-compound": 0.55,
    "legs-quad": 1.12,
    "back-horizontal": 0.6,
    "back-vertical": 0.52,
    "legs-hinge": 0.92,
    "shoulders-compound": 0.37
  };
}

function normalizeForMatch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function roundToNearest(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
}
