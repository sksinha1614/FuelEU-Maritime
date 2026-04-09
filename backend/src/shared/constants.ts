export const REFERENCE_GHG_INTENSITY = 91.16; // gCO2eq/MJ
export const TARGET_REDUCTION_2025 = 0.02; // 2%
export const TARGET_GHG_INTENSITY_2025 =
  REFERENCE_GHG_INTENSITY * (1 - TARGET_REDUCTION_2025); // 89.3368 gCO2eq/MJ
export const LCV_MJ_PER_TONNE = 41_000; // MJ/t (VLSFO equivalent)
export const PENALTY_RATE_EUR_PER_TONNE = 2_400; // EUR/t

export const GHG_TARGETS: Record<number, number> = {
  2025: 89.3368,
  2026: 89.3368,
  2027: 89.3368,
  2028: 89.3368,
  2029: 89.3368,
  2030: 85.6904,
  2035: 77.9418,
  2040: 62.9004,
  2045: 34.6408,
  2050: 18.232,
};

export function getTargetForYear(year: number): number {
  if (year >= 2050) return GHG_TARGETS[2050];
  if (year >= 2045) return GHG_TARGETS[2045];
  if (year >= 2040) return GHG_TARGETS[2040];
  if (year >= 2035) return GHG_TARGETS[2035];
  if (year >= 2030) return GHG_TARGETS[2030];
  if (year >= 2025) return GHG_TARGETS[2025];
  return REFERENCE_GHG_INTENSITY;
}
