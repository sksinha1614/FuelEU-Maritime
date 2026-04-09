import { AdjustedComplianceBalance } from '../domain/Compliance';
import { RouteRepository } from '../ports/RouteRepository';
import { ComplianceRepository } from '../ports/ComplianceRepository';
import { BankRepository } from '../ports/BankRepository';
import { getTargetForYear, LCV_MJ_PER_TONNE } from '../../shared/constants';

export class GetAdjustedCB {
  constructor(
    private routeRepo: RouteRepository,
    private complianceRepo: ComplianceRepository,
    private bankRepo: BankRepository
  ) {}

  async execute(shipId: string, year: number): Promise<AdjustedComplianceBalance> {
    // Compute initial CB
    const route = await this.routeRepo.findByRouteId(shipId);
    if (!route) {
      throw new Error(`Route/Ship ${shipId} not found`);
    }

    const target = getTargetForYear(year);
    const energyMJ = route.fuelConsumption * LCV_MJ_PER_TONNE;
    const initialCB = (target - route.ghgIntensity) * energyMJ;

    // Get banked surplus
    const bankedSurplus = await this.bankRepo.getTotalBanked(shipId);

    const adjustedCB = initialCB + bankedSurplus;

    return {
      shipId,
      year,
      initialCB,
      bankedSurplus,
      adjustedCB,
    };
  }

  async executeForAllShips(year: number): Promise<AdjustedComplianceBalance[]> {
    const routes = await this.routeRepo.findAll({ year });
    const results: AdjustedComplianceBalance[] = [];

    for (const route of routes) {
      const result = await this.execute(route.routeId, year);
      results.push(result);
    }

    return results;
  }
}
