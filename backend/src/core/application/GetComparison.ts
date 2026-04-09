import { RouteComparison } from '../domain/Route';
import { RouteRepository } from '../ports/RouteRepository';
import { TARGET_GHG_INTENSITY_2025 } from '../../shared/constants';

export class GetComparison {
  constructor(private routeRepo: RouteRepository) {}

  async execute(): Promise<{ baseline: { routeId: string; ghgIntensity: number }; comparisons: RouteComparison[] }> {
    const baseline = await this.routeRepo.findBaseline();
    if (!baseline) {
      throw new Error('No baseline route set. Please set a baseline first.');
    }

    const others = await this.routeRepo.findNonBaseline();

    const comparisons: RouteComparison[] = others.map((route) => {
      const percentDiff =
        ((route.ghgIntensity / baseline.ghgIntensity) - 1) * 100;
      const compliant = route.ghgIntensity <= TARGET_GHG_INTENSITY_2025;

      return {
        routeId: route.routeId,
        vesselType: route.vesselType,
        fuelType: route.fuelType,
        year: route.year,
        ghgIntensity: route.ghgIntensity,
        baselineGhgIntensity: baseline.ghgIntensity,
        percentDiff: Math.round(percentDiff * 100) / 100,
        compliant,
      };
    });

    return {
      baseline: { routeId: baseline.routeId, ghgIntensity: baseline.ghgIntensity },
      comparisons,
    };
  }
}
