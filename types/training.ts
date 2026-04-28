// ---------------------------------------------------------------------------
// Guardrail shared types (defined here to avoid circular imports with lib/guardrails)
// ---------------------------------------------------------------------------

export type MuscleGroup =
  | "pectoraux"
  | "dos"
  | "epaules"
  | "biceps"
  | "triceps"
  | "jambes"
  | "abdos"
  | "cardio"
  | "autre";

export type ExerciseClassification = "force" | "hypertrophie" | "cardio" | "mobilite" | "technique";

export type AdaptationExplanation = {
  decision: string;
  raison: string;
  regleAppliquee: string;
  ceQueDevraisComprendre: string;
  impact: string;
};

/** Subset of GuardrailResult stored in CompletedSession (avoids circular import with lib/guardrails). */
export type GuardrailSummary = {
  allowed: boolean;
  adjustedDecision: ProgressionDecision;
  adjustedLoad?: string;
  confidence: "élevé" | "moyen" | "faible";
  explanation: AdaptationExplanation;
  violations: Array<{ rule: string; reason: string; severity: "block" | "warn" }>;
};

// ---------------------------------------------------------------------------

export type Weekday =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type EffortStatus = "ok" | "easy" | "hard" | "pain" | "skipped";

export type LoadUnit = "kg" | "lb";

export type BreathFeedback =
  | "bon"
  | "correct"
  | "difficile"
  | "tres-mauvais"
  | "vertige"
  | "oppression";

export type CautionLevel = "prudent" | "normal" | "agressif";

export type ProgressionDecision = "augmenter" | "maintenir" | "baisser" | "remplacer" | "alerte";

export type StrengthReference = {
  lift: string;
  value: string;
  note?: string;
};

export type UserSportProfile = {
  firstName: string;
  age: number;
  heightCm: number;
  startingWeightKg: number;
  targetWeightKg: number;
  mainGoal: string;
  secondaryGoals: string[];
  gym: string;
  judoDays: Weekday[];
  cardioLevel: string;
  sleep: string;
  medicalNotes: string[];
  watchPoints: string[];
  preferences: string[];
  avoid: string[];
  strengthReferences: StrengthReference[];
};

export type Exercise = {
  id: string;
  name: string;
  target: string;
  plannedLoad?: string;
  rest: string;
  cue: string;
  muscleGroups?: MuscleGroup[];
  classification?: ExerciseClassification;
};

export type PlannedSession = {
  id: string;
  weekday: Weekday;
  title: string;
  focus: string;
  duration: string;
  intensity: "Légère" | "Modérée" | "Soutenue";
  scheduleLabel?: string;
  notes?: string[];
  exercises: Exercise[];
};

export type CoachSeed = {
  profile: UserSportProfile;
  weeklyProgram: PlannedSession[];
};

export type ExerciseLog = {
  exerciseId: string;
  status?: EffortStatus;
  usedLoad: string;
  completedReps: string;
  comment: string;
};

export type SessionFeedback = {
  difficulty: number;
  globalPain: number;
  energy: number;
  breath: BreathFeedback;
};

export type SessionTimer = {
  startedAt: string;
  isPaused: boolean;
  pausedAt?: string;
  pausedTotalMs: number;
};

export type ExerciseTiming = {
  activeExerciseId?: string;
  activeExerciseStartedAt?: string;
  elapsedByExerciseMs: Record<string, number>;
};

export type ExerciseProgressionLog = {
  exerciseId: string;
  exerciseName: string;
  nextLoad: string;
  nextTarget: string;
  decision: ProgressionDecision;
  reason: string;
  warning?: string;
  replacementSuggestion?: string;
};

export type CoachAiDecision = {
  exercise: string;
  recommendation: "augmenter" | "maintenir" | "baisser" | "remplacer";
  reason: string;
};

export type CoachAiResponse = {
  summary: string;
  decisions: CoachAiDecision[];
  warnings: string[];
  nextSessionAdjustments: string[];
  motivationalMessage: string;
};

export type ActiveSession = {
  dateKey: string;
  sessionId: string;
  startedAt: string;
  logs: Record<string, ExerciseLog>;
  feedback: SessionFeedback;
  timer: SessionTimer;
  timing: ExerciseTiming;
  replacements?: Record<string, Exercise>;
};

export type CompletedSession = ActiveSession & {
  id: string;
  completedAt: string;
  title: string;
  focus: string;
  mainExercises: string[];
  progressions: Record<string, ExerciseProgressionLog>;
  nextSessionTitle: string;
  nextSessionDateKey: string;
  aiCoach?: CoachAiResponse;
  totalDurationMs: number;
  exerciseDurationsMs: Record<string, number>;
  adaptationExplanations?: Record<string, GuardrailSummary>;
};

export type WeightEntry = {
  date: string; // ISO date string
  kg: number;
};

export type Profile = {
  id: string;
  name: string;
  avatar: string; // emoji
};

export type UserSettings = {
  athleteName: string;
  loadUnit: LoadUnit;
  currentWeightKg: number;
  targetWeightKg: number;
  benchOneRepMaxKg: number;
  judoDays: Weekday[];
  cautionLevel: CautionLevel;
  aiEnabled: boolean;
  darkMode: boolean;
  age: number;
  heightCm: number;
  gym: string;
  mainGoal: string;
  weightLog?: WeightEntry[];
};
