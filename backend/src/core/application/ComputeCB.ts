import { ComplianceBalance } from '../domain/Compliance';
import { RouteRepository } from '../ports/RouteRepository';
import { ComplianceRepository } from '../ports/ComplianceRepository';
import { getTargetForYear, LCV_MJ_PER_TONNE } from '../../shared/constants';

export class ComputeCB {
  constructor(
    private routeRepo: RouteRepository,
    private complianceRepo: ComplianceRepository
  ) {}

  async execute(shipId: string, year: number): Promise<ComplianceBalance> {
    const route = await this.routeRepo.findByRouteId(shipId);
    if (!route) {
      throw new Error(`Route/Ship ${shipId} not found`);
    }

    const target = getTargetForYear(year);
    const energyMJ = route.fuelConsumption * LCV_MJ_PER_TONNE;
    const cb = (target - route.ghgIntensity) * energyMJ;

    await this.complianceRepo.upsert(shipId, year, cb);

    return {
      shipId,
      year,
      ghgIntensity: route.ghgIntensity,
      fuelConsumption: route.fuelConsumption,
      energyMJ,
      target,
      cb,
    };
  }
}
