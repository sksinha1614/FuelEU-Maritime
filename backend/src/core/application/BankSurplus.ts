import { BankEntry } from '../domain/Bank';
import { RouteRepository } from '../ports/RouteRepository';
import { ComplianceRepository } from '../ports/ComplianceRepository';
import { BankRepository } from '../ports/BankRepository';
import { getTargetForYear, LCV_MJ_PER_TONNE } from '../../shared/constants';

export class BankSurplus {
  constructor(
    private routeRepo: RouteRepository,
    private complianceRepo: ComplianceRepository,
    private bankRepo: BankRepository
  ) {}

  async execute(shipId: string, year: number): Promise<BankEntry> {
    const route = await this.routeRepo.findByRouteId(shipId);
    if (!route) {
      throw new Error(`Route/Ship ${shipId} not found`);
    }

    const target = getTargetForYear(year);
    const energyMJ = route.fuelConsumption * LCV_MJ_PER_TONNE;
    const cb = (target - route.ghgIntensity) * energyMJ;

    if (cb <= 0) {
      throw new Error(
        `Cannot bank: Compliance balance for ${shipId} is negative (${cb} gCO2eq). Only surplus can be banked.`
      );
    }

    return this.bankRepo.create(shipId, year, cb);
  }
}
