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

export type UserSex = "female" | "male" | "other" | "prefer-not-to-say";

export type RecoveryProfile = "poor" | "irregular" | "regular" | "good";

export type SessionDurationPreference = "short" | "standard" | "long";

export type ExternalSportIntensity = "low" | "moderate" | "high";

export type BodyArea =
  | "wrist"
  | "shoulder"
  | "back"
  | "knee"
  | "hip"
  | "ankle"
  | "elbow"
  | "neck"
  | "cardio"
  | "other";

export type ConstraintSeverity = "info" | "caution" | "avoid";

export type PrimaryGoal =
  | "perte-gras"
  | "prise-masse"
  | "recomposition"
  | "performance"
  | "sante";

export type ExperienceLevel = "debutant" | "intermediaire" | "avance";

export type Equipment = "salle-complete" | "halteres-maison" | "poids-corps";

export type MovementPattern =
  | "chest-compound"
  | "chest-isolation"
  | "back-vertical"
  | "back-horizontal"
  | "legs-quad"
  | "legs-hinge"
  | "legs-calf"
  | "shoulders-compound"
  | "shoulders-lateral"
  | "shoulders-rear"
  | "arms-biceps"
  | "arms-triceps"
  | "core"
  | "cardio-steady"
  | "cardio-hiit"
  | "mobility"
  | "fullbody";

export type ProgressionDecision = "augmenter" | "maintenir" | "baisser" | "remplacer" | "alerte";

export type StrengthReference = {
  lift: string;
  value: string;
  note?: string;
  estimatedOneRepMaxKg?: number;
  confidence?: "declared" | "estimated" | "measured";
  lastTestedAt?: string;
};

export type ExternalSport = {
  id: string;
  name: string;
  days: Weekday[];
  intensity: ExternalSportIntensity;
  notes?: string;
};

export type TrainingConstraint = {
  id: string;
  area: BodyArea;
  label: string;
  severity: ConstraintSeverity;
  notes?: string;
  avoidExerciseIds?: string[];
  createdAt?: string;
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
  schemaVersion: number;
  athleteName: string;
  sex: UserSex;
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
  cardioLevel: string;
  sleepQuality: string;
  recoveryProfile: RecoveryProfile;
  medicalNotes: string;
  watchPoints: string[];
  preferences: string[];
  avoid: string[];
  availableDays: Weekday[];
  externalSports: ExternalSport[];
  constraints: TrainingConstraint[];
  strengthReferences: StrengthReference[];
  sessionDurationPreference: SessionDurationPreference;
  weightLog?: WeightEntry[];
  primaryGoal?: PrimaryGoal;
  experienceLevel?: ExperienceLevel;
  equipment?: Equipment;
  weeklyFrequency?: number; // 2-6
};
