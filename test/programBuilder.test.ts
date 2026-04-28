import test from "node:test";
import assert from "node:assert/strict";
import { buildProgram } from "@/lib/programBuilder";
import { CURRENT_SETTINGS_SCHEMA_VERSION } from "@/lib/settingsSchema";
import type { UserSettings } from "@/types/training";

const baseSettings: UserSettings = {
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
  availableDays: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
  externalSports: [],
  constraints: [],
  strengthReferences: [],
  sessionDurationPreference: "standard"
};

test("program frequency controls number of generated sessions", () => {
  const program = buildProgram({
    ...baseSettings,
    primaryGoal: "prise-masse",
    weeklyFrequency: 3,
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  assert.equal(program.length, 3);
  assert.deepEqual(program.map((session) => session.title), ["Push", "Pull", "Legs"]);
});

test("judo days are avoided when there are enough free days", () => {
  const program = buildProgram({
    ...baseSettings,
    primaryGoal: "recomposition",
    weeklyFrequency: 3,
    judoDays: ["monday", "friday"],
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  assert.equal(program.length, 3);
  assert.equal(program.some((session) => session.weekday === "monday" || session.weekday === "friday"), false);
});

test("available days cap and place generated sessions", () => {
  const program = buildProgram({
    ...baseSettings,
    primaryGoal: "prise-masse",
    weeklyFrequency: 5,
    availableDays: ["tuesday", "saturday"],
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  assert.equal(program.length, 2);
  assert.deepEqual(program.map((session) => session.weekday), ["tuesday", "saturday"]);
});

test("external sports are avoided when enough available days remain", () => {
  const program = buildProgram({
    ...baseSettings,
    primaryGoal: "recomposition",
    weeklyFrequency: 3,
    availableDays: ["monday", "tuesday", "wednesday", "thursday"],
    externalSports: [
      {
        id: "judo",
        name: "Judo",
        days: ["monday"],
        intensity: "high"
      }
    ],
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  assert.equal(program.some((session) => session.weekday === "monday"), false);
});

test("different goals produce different program structures", () => {
  const mass = buildProgram({
    ...baseSettings,
    primaryGoal: "prise-masse",
    weeklyFrequency: 4,
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });
  const fatLoss = buildProgram({
    ...baseSettings,
    primaryGoal: "perte-gras",
    weeklyFrequency: 4,
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  assert.notDeepEqual(
    mass.map((session) => session.title),
    fatLoss.map((session) => session.title)
  );
  assert.equal(fatLoss.some((session) => /cardio/i.test(`${session.title} ${session.focus}`)), true);
});

test("beginner experience reduces set count on generated targets", () => {
  const beginner = buildProgram({
    ...baseSettings,
    primaryGoal: "performance",
    weeklyFrequency: 2,
    equipment: "salle-complete",
    experienceLevel: "debutant"
  });
  const intermediate = buildProgram({
    ...baseSettings,
    primaryGoal: "performance",
    weeklyFrequency: 2,
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  assert.match(intermediate[0].exercises[0].target, /^4 x/);
  assert.match(beginner[0].exercises[0].target, /^3 x/);
});

test("short sessions reduce exercise count and duration", () => {
  const standard = buildProgram({
    ...baseSettings,
    primaryGoal: "prise-masse",
    weeklyFrequency: 3,
    sessionDurationPreference: "standard",
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });
  const short = buildProgram({
    ...baseSettings,
    primaryGoal: "prise-masse",
    weeklyFrequency: 3,
    sessionDurationPreference: "short",
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  assert.equal(short[0].duration, "35-45 min");
  assert.ok(short[0].exercises.length < standard[0].exercises.length);
});

test("avoid list removes matching exercises", () => {
  const program = buildProgram({
    ...baseSettings,
    primaryGoal: "prise-masse",
    weeklyFrequency: 4,
    avoid: ["dips"],
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  const names = program.flatMap((session) => session.exercises.map((exercise) => exercise.name.toLowerCase()));
  assert.equal(names.some((name) => name.includes("dips")), false);
});

test("sex and bodyweight calibrate conservative starting loads when no strength reference exists", () => {
  const female = buildProgram({
    ...baseSettings,
    sex: "female",
    benchOneRepMaxKg: 0,
    strengthReferences: [],
    primaryGoal: "recomposition",
    weeklyFrequency: 2,
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });
  const male = buildProgram({
    ...baseSettings,
    sex: "male",
    benchOneRepMaxKg: 0,
    strengthReferences: [],
    primaryGoal: "recomposition",
    weeklyFrequency: 2,
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  const femaleLoad = Number(female[0].exercises[0].plannedLoad?.match(/\d+(?:,\d+)?/)?.[0].replace(",", "."));
  const maleLoad = Number(male[0].exercises[0].plannedLoad?.match(/\d+(?:,\d+)?/)?.[0].replace(",", "."));

  assert.ok(Number.isFinite(femaleLoad));
  assert.ok(Number.isFinite(maleLoad));
  assert.ok(maleLoad > femaleLoad);
});

test("bench one rep max calibrates chest-compound planned load", () => {
  const program = buildProgram({
    ...baseSettings,
    benchOneRepMaxKg: 120,
    strengthReferences: [],
    primaryGoal: "recomposition",
    weeklyFrequency: 2,
    equipment: "salle-complete",
    experienceLevel: "intermediaire"
  });

  assert.equal(program[0].exercises[0].plannedLoad, "87,5 kg");
});
