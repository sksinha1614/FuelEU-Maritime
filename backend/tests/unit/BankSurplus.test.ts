import { BankSurplus } from '../../src/core/application/BankSurplus';
import { RouteRepository } from '../../src/core/ports/RouteRepository';
import { ComplianceRepository } from '../../src/core/ports/ComplianceRepository';
import { BankRepository } from '../../src/core/ports/BankRepository';
import { Route } from '../../src/core/domain/Route';

const surplusRoute: Route = {
  id: 2, routeId: 'R002', vesselType: 'BulkCarrier', fuelType: 'LNG',
  year: 2024, ghgIntensity: 88.0, fuelConsumption: 4800, distance: 11500,
  totalEmissions: 4200, isBaseline: false,
};

const deficitRoute: Route = {
  id: 3, routeId: 'R003', vesselType: 'Tanker', fuelType: 'MGO',
  year: 2024, ghgIntensity: 93.5, fuelConsumption: 5100, distance: 12500,
  totalEmissions: 4700, isBaseline: false,
};

function createMocks(route: Route | null) {
  const routeRepo: RouteRepository = {
    findAll: jest.fn(),
    findByRouteId: jest.fn().mockResolvedValue(route),
    findBaseline: jest.fn(),
    setBaseline: jest.fn(),
    findNonBaseline: jest.fn(),
  };
  const complianceRepo: ComplianceRepository = {
    upsert: jest.fn(),
    findByShipAndYear: jest.fn(),
  };
  const bankRepo: BankRepository = {
    findByShipAndYear: jest.fn(),
    findByShip: jest.fn(),
    getTotalBanked: jest.fn(),
    create: jest.fn().mockResolvedValue({ id: 1, shipId: 'R002', year: 2025, amountGco2eq: 263082240, createdAt: new Date() }),
    deduct: jest.fn(),
  };
  return { routeRepo, complianceRepo, bankRepo };
}

describe('BankSurplus', () => {
  it('should bank surplus when CB is positive', async () => {
    const { routeRepo, complianceRepo, bankRepo } = createMocks(surplusRoute);
    const bankSurplus = new BankSurplus(routeRepo, complianceRepo, bankRepo);

    const result = await bankSurplus.execute('R002', 2025);
    expect(bankRepo.create).toHaveBeenCalledWith('R002', 2025, expect.any(Number));
    expect(result.amountGco2eq).toBeGreaterThan(0);
  });

  it('should reject banking when CB is negative', async () => {
    const { routeRepo, complianceRepo, bankRepo } = createMocks(deficitRoute);
    const bankSurplus = new BankSurplus(routeRepo, complianceRepo, bankRepo);

    await expect(bankSurplus.execute('R003', 2025)).rejects.toThrow('Cannot bank');
  });
});
