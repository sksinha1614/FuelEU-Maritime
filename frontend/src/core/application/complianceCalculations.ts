import { TARGET_GHG_INTENSITY_2025 } from '../../shared/constants';

const LCV_MJ_PER_TONNE = 41_000;

export function computeComplianceBalance(
  ghgIntensity: number,
  fuelConsumption: number,
  target: number = TARGET_GHG_INTENSITY_2025
): number {
  const energyMJ = fuelConsumption * LCV_MJ_PER_TONNE;
  return (target - ghgIntensity) * energyMJ;
}

export function computePercentDiff(
  comparisonIntensity: number,
  baselineIntensity: number
): number {
  return ((comparisonIntensity / baselineIntensity) - 1) * 100;
}

export function isCompliant(
  ghgIntensity: number,
  target: number = TARGET_GHG_INTENSITY_2025
): boolean {
  return ghgIntensity <= target;
}

export function validatePool(
  members: { cbBefore: number }[]
): { valid: boolean; sum: number } {
  const sum = members.reduce((acc, m) => acc + m.cbBefore, 0);
  return { valid: sum >= 0 && members.length >= 2, sum };
}
