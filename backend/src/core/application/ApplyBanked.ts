import { BankApplication } from '../domain/Bank';
import { ComplianceRepository } from '../ports/ComplianceRepository';
import { BankRepository } from '../ports/BankRepository';
import { RouteRepository } from '../ports/RouteRepository';
import { getTargetForYear, LCV_MJ_PER_TONNE } from '../../shared/constants';

export class ApplyBanked {
  constructor(
    private routeRepo: RouteRepository,
    private complianceRepo: ComplianceRepository,
    private bankRepo: BankRepository
  ) {}

  async execute(shipId: string, year: number, amount: number): Promise<BankApplication> {
    const route = await this.routeRepo.findByRouteId(shipId);
    if (!route) {
      throw new Error(`Route/Ship ${shipId} not found`);
    }

    const totalBanked = await this.bankRepo.getTotalBanked(shipId);
    if (amount > totalBanked) {
      throw new Error(
        `Cannot apply ${amount} gCO2eq: only ${totalBanked} gCO2eq banked for ${shipId}`
      );
    }

    const target = getTargetForYear(year);
    const energyMJ = route.fuelConsumption * LCV_MJ_PER_TONNE;
    const cbBefore = (target - route.ghgIntensity) * energyMJ;

    await this.bankRepo.deduct(shipId, amount);

    const cbAfter = cbBefore + amount;

    await this.complianceRepo.upsert(shipId, year, cbAfter);

    return {
      cbBefore,
      applied: amount,
      cbAfter,
    };
  }
}
