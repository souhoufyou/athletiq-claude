import test from "node:test";
import assert from "node:assert/strict";
import { adaptProgramAfterSession } from "@/lib/programAdaptation";
import { CURRENT_SETTINGS_SCHEMA_VERSION } from "@/lib/settingsSchema";
import type { CompletedSession, PlannedSession, UserSettings } from "@/types/training";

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

const program: PlannedSession[] = [
  {
    id: "session-a",
    weekday: "monday",
    title: "A",
    focus: "Push",
    duration: "60 min",
    intensity: "Soutenue",
    exercises: [
      {
        id: "bench",
        name: "Developpe couche",
        target: "4 x 8-10",
        plannedLoad: "80 kg",
        rest: "90 s",
        cue: "Controle"
      }
    ]
  },
  {
    id: "session-b",
    weekday: "wednesday",
    title: "B",
    focus: "Push",
    duration: "60 min",
    intensity: "Soutenue",
    exercises: [
      {
        id: "bench",
        name: "Developpe couche",
        target: "4 x 8-10",
        plannedLoad: "80 kg",
        rest: "90 s",
        cue: "Controle"
      }
    ]
  }
];

test("hard session reduces next session stress", () => {
  const completed = makeCompletedSession({
    difficulty: 9,
    energy: 3,
    status: "hard"
  });

  const adapted = adaptProgramAfterSession(program, completed, settings);

  assert.equal(adapted[1].intensity, "Modérée");
  assert.equal(adapted[1].exercises[0].target, "3 x 8-10");
  assert.equal(adapted[1].exercises[0].plannedLoad, "76 kg");
  assert.match(adapted[1].notes?.join(" ") ?? "", /trop dure/);
});

test("pain replacement is applied to future occurrences of the same exercise", () => {
  const completed = makeCompletedSession({
    difficulty: 6,
    energy: 6,
    globalPain: 5,
    status: "pain",
    replacementSuggestion: "Chest press prise neutre"
  });

  const adapted = adaptProgramAfterSession(program, completed, settings);

  assert.match(adapted[1].exercises[0].name, /Alternative/);
  assert.match(adapted[1].exercises[0].cue, /Chest press prise neutre/);
  assert.equal(adapted[1].intensity, "Modérée");
});

function makeCompletedSession({
  difficulty,
  energy,
  globalPain = 0,
  replacementSuggestion,
  status
}: {
  difficulty: number;
  energy: number;
  globalPain?: number;
  replacementSuggestion?: string;
  status: "easy" | "hard" | "ok" | "pain";
}): CompletedSession {
  return {
    dateKey: "2026-04-27",
    sessionId: "session-a",
    startedAt: "2026-04-27T10:00:00.000Z",
    logs: {
      bench: {
        exerciseId: "bench",
        status,
        usedLoad: "80 kg",
        completedReps: "8/7/6/5",
        comment: status === "pain" ? "douleur poignet" : "trop dur"
      }
    },
    feedback: {
      difficulty,
      globalPain,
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
        nextLoad: "72 kg",
        nextTarget: "3 x 8-10",
        decision: replacementSuggestion ? "remplacer" : "baisser",
        reason: "Test",
        replacementSuggestion
      }
    },
    nextSessionTitle: "B",
    nextSessionDateKey: "2026-04-29",
    totalDurationMs: 3600000,
    exerciseDurationsMs: {}
  };
}
