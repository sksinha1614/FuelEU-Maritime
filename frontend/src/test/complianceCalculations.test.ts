import { describe, it, expect } from 'vitest';
import {
  computeComplianceBalance,
  computePercentDiff,
  isCompliant,
  validatePool,
} from '../core/application/complianceCalculations';

describe('complianceCalculations', () => {
  describe('computeComplianceBalance', () => {
    it('returns positive CB for ship below target', () => {
      // R002: ghg=88.0, fuel=4800t, target=89.3368
      const cb = computeComplianceBalance(88.0, 4800);
      // (89.3368 - 88.0) * 4800 * 41000 = 1.3368 * 196800000 = ~263,082,240
      expect(cb).toBeCloseTo(263082240, -2);
      expect(cb).toBeGreaterThan(0);
    });

    it('returns negative CB for ship above target', () => {
      // R003: ghg=93.5, fuel=5100t
      const cb = computeComplianceBalance(93.5, 5100);
      expect(cb).toBeLessThan(0);
    });

    it('returns zero CB when exactly at target', () => {
      const cb = computeComplianceBalance(89.3368, 5000);
      expect(Math.abs(cb)).toBeLessThan(1);
    });
  });

  describe('computePercentDiff', () => {
    it('computes negative diff for lower intensity', () => {
      const diff = computePercentDiff(88.0, 91.0);
      expect(diff).toBeCloseTo(-3.30, 1);
    });

    it('computes positive diff for higher intensity', () => {
      const diff = computePercentDiff(93.5, 91.0);
      expect(diff).toBeCloseTo(2.75, 1);
    });
  });

  describe('isCompliant', () => {
    it('returns true for intensity below target', () => {
      expect(isCompliant(88.0)).toBe(true);
    });

    it('returns false for intensity above target', () => {
      expect(isCompliant(93.5)).toBe(false);
    });

    it('returns true for intensity exactly at target', () => {
      expect(isCompliant(89.3368)).toBe(true);
    });
  });

  describe('validatePool', () => {
    it('validates pool with positive sum', () => {
      const result = validatePool([
        { cbBefore: 500 },
        { cbBefore: -200 },
      ]);
      expect(result.valid).toBe(true);
      expect(result.sum).toBe(300);
    });

    it('rejects pool with negative sum', () => {
      const result = validatePool([
        { cbBefore: 100 },
        { cbBefore: -500 },
      ]);
      expect(result.valid).toBe(false);
    });

    it('rejects pool with single member', () => {
      const result = validatePool([{ cbBefore: 100 }]);
      expect(result.valid).toBe(false);
    });
  });
});
