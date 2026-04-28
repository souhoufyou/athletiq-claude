import test from "node:test";
import assert from "node:assert/strict";
import { adaptSettingsAfterSession } from "@/lib/profileAdaptation";
import { CURRENT_SETTINGS_SCHEMA_VERSION } from "@/lib/settingsSchema";
import type { CompletedSession, UserSettings } from "@/types/training";

const settings: UserSettings = {
  schemaVersion: CURRENT_SETTINGS_SCHEMA_VERSION,
  athleteName: "Test",
  sex: "prefer-not-to-say",
  loadUnit: "kg",
  currentWeightKg: 80,
  targetWeightKg: 75,
  benchOneRepMaxKg: 100,
  judoDays: [],
  cautionLevel: "normal",
  aiEnabled: false,
  darkMode: false,
  age: 30,
  heightCm: 175,
  gym: "",
  mainGoal: "Test",
  cardioLevel: "Modere",
  sleepQuality: "Regulier",
  recoveryProfile: "regular",
  medicalNotes: "",
  watchPoints: [],
  preferences: [],
  avoid: [],
  availableDays: ["monday", "wednesday"],
  externalSports: [],
  constraints: [],
  strengthReferences: [],
  sessionDurationPreference: "standard"
};

test("pain feedback becomes a profile constraint and irregular recovery", () => {
  const next = adaptSettingsAfterSession(settings, makeCompletedSession("pain", 6, 5, "douleur poignet"));

  assert.equal(next.recoveryProfile, "irregular");
  assert.equal(next.constraints.length, 1);
  assert.equal(next.constraints[0].area, "wrist");
  assert.match(next.watchPoints.join(" "), /Douleur sur Developpe couche/);
});

test("easy sessions can recover an irregular recovery profile", () => {
  const next = adaptSettingsAfterSession(
    { ...settings, recoveryProfile: "irregular" },
    makeCompletedSession("easy", 3, 8, "")
  );

  assert.equal(next.recoveryProfile, "regular");
});

function makeCompletedSession(
  status: "easy" | "hard" | "ok" | "pain",
  difficulty: number,
  energy: number,
  comment: string
): CompletedSession {
  return {
    dateKey: "2026-04-27",
    sessionId: "session-a",
    startedAt: "2026-04-27T10:00:00.000Z",
    logs: {
      bench: {
        exerciseId: "bench",
        status,
        usedLoad: "80 kg",
        completedReps: "8/8/8/8",
        comment
      }
    },
    feedback: {
      difficulty,
      globalPain: status === "pain" ? 4 : 0,
      energy,
      breath: "correct"
    },
    timer: {
      startedAt: "2026-04-27T10:00:00.000Z",
      isPaused: false,
      pausedTotalMs: 0
    },
    timing: {
      elapsedByExerciseMs: {}
    },
    id: "completed-a",
    completedAt: "2026-04-27T11:00:00.000Z",
    title: "A",
    focus: "Push",
    mainExercises: ["Developpe couche"],
    progressions: {
      bench: {
        exerciseId: "bench",
        exerciseName: "Developpe couche",
        nextLoad: "80 kg",
        nextTarget: "4 x 8-10",
        decision: status === "pain" ? "remplacer" : "maintenir",
        reason: "Test",
        replacementSuggestion: status === "pain" ? "Chest press prise neutre" : undefined
      }
    },
    nextSessionTitle: "B",
    nextSessionDateKey: "2026-04-29",
    totalDurationMs: 3600000,
    exerciseDurationsMs: {}
  };
}
