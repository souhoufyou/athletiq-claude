import type {
  BodyArea,
  CompletedSession,
  RecoveryProfile,
  TrainingConstraint,
  UserSettings
} from "@/types/training";

export function adaptSettingsAfterSession(settings: UserSettings, completed: CompletedSession): UserSettings {
  const painConstraints = buildPainConstraints(completed, settings.constraints);
  const fatigueWatchPoint = buildFatigueWatchPoint(completed);
  const watchPoints = appendUnique(
    settings.watchPoints,
    [
      ...painConstraints.map((constraint) => constraint.label),
      fatigueWatchPoint
    ].filter((item): item is string => Boolean(item)),
    20
  );

  return {
    ...settings,
    recoveryProfile: adaptRecoveryProfile(settings.recoveryProfile, completed),
    watchPoints,
    constraints: mergeConstraints(settings.constraints, painConstraints)
  };
}

function buildPainConstraints(
  completed: CompletedSession,
  existing: TrainingConstraint[]
): TrainingConstraint[] {
  const constraints: TrainingConstraint[] = [];

  Object.values(completed.logs)
    .filter((log) => log.status === "pain")
    .forEach((log) => {
      const progression = completed.progressions?.[log.exerciseId];
      const exerciseName = progression?.exerciseName ?? log.exerciseId;
      const label = `Douleur sur ${exerciseName}${log.comment ? `: ${log.comment}` : ""}`;
      const area = inferBodyArea(`${exerciseName} ${log.comment}`);
      const alreadyExists = existing.some((constraint) => normalize(constraint.label) === normalize(label));

      if (!alreadyExists) {
        constraints.push({
          id: `pain-${completed.dateKey}-${log.exerciseId}`,
          area,
          label,
          severity: "caution",
          notes: progression?.replacementSuggestion,
          createdAt: completed.completedAt
        });
      }
    });

  return constraints;
}

function buildFatigueWatchPoint(completed: CompletedSession): string | undefined {
  if (completed.feedback.globalPain >= 4) {
    return `Douleur globale ${completed.feedback.globalPain}/10 le ${completed.dateKey}`;
  }

  if (completed.feedback.difficulty >= 8 || completed.feedback.energy <= 3) {
    return `Fatigue elevee le ${completed.dateKey}`;
  }

  return undefined;
}

function adaptRecoveryProfile(current: RecoveryProfile, completed: CompletedSession): RecoveryProfile {
  const breathAlert = completed.feedback.breath === "vertige" || completed.feedback.breath === "oppression";
  const hasPain = completed.feedback.globalPain >= 4 ||
    Object.values(completed.logs).some((log) => log.status === "pain");
  const fatigueHigh = completed.feedback.difficulty >= 8 || completed.feedback.energy <= 3;
  const easySession =
    completed.feedback.difficulty <= 4 &&
    completed.feedback.globalPain <= 1 &&
    completed.feedback.energy >= 7 &&
    Object.values(completed.logs).filter((log) => log.status === "easy").length >=
      Math.ceil(Math.max(1, Object.values(completed.logs).length) * 0.6);

  if (breathAlert || completed.feedback.globalPain >= 6) return "poor";
  if (hasPain || fatigueHigh) return current === "poor" ? "poor" : "irregular";
  if (easySession && (current === "poor" || current === "irregular")) return "regular";

  return current;
}

function mergeConstraints(existing: TrainingConstraint[], additions: TrainingConstraint[]): TrainingConstraint[] {
  const next = [...existing];

  for (const addition of additions) {
    if (!next.some((constraint) => normalize(constraint.label) === normalize(addition.label))) {
      next.push(addition);
    }
  }

  return next.slice(-30);
}

function appendUnique(existing: string[], additions: string[], max: number): string[] {
  const next = [...existing];

  for (const addition of additions) {
    if (!next.some((item) => normalize(item) === normalize(addition))) {
      next.push(addition);
    }
  }

  return next.slice(-max);
}

function inferBodyArea(value: string): BodyArea {
  const text = normalize(value);
  if (text.includes("poignet") || text.includes("wrist")) return "wrist";
  if (text.includes("epaule") || text.includes("shoulder")) return "shoulder";
  if (text.includes("coude") || text.includes("elbow")) return "elbow";
  if (text.includes("dos") || text.includes("lombaire") || text.includes("back")) return "back";
  if (text.includes("genou") || text.includes("knee")) return "knee";
  if (text.includes("hanche") || text.includes("hip")) return "hip";
  if (text.includes("cheville") || text.includes("ankle")) return "ankle";
  if (text.includes("nuque") || text.includes("cou") || text.includes("neck")) return "neck";
  if (text.includes("souffle") || text.includes("cardio")) return "cardio";
  return "other";
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
