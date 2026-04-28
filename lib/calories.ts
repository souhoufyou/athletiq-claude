// MET values (metabolic equivalent) per session intensity
const MET: Record<string, number> = {
  Légère: 3.0,
  Modérée: 4.5,
  Soutenue: 6.0
};

export type CalorieEstimate = {
  low: number;
  high: number;
  met: number;
};

/**
 * Local calorie estimate: MET × weight_kg × duration_hours ±15 %
 * Uses session intensity label; falls back to Modérée when unknown.
 */
export function estimateCalories(
  intensity: string,
  weightKg: number,
  totalDurationMs: number
): CalorieEstimate {
  const met = MET[intensity] ?? 4.5;
  const hours = totalDurationMs / 1_000 / 3_600;
  const base = met * weightKg * hours;
  return {
    low: Math.round(base * 0.85),
    high: Math.round(base * 1.15),
    met
  };
}
