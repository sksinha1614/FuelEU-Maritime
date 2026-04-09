import { ApplyBanked } from '../../src/core/application/ApplyBanked';
import { Route } from '../../src/core/domain/Route';

const route: Route = {
  id: 3, routeId: 'R003', vesselType: 'Tanker', fuelType: 'MGO',
  year: 2024, ghgIntensity: 93.5, fuelConsumption: 5100, distance: 12500,
  totalEmissions: 4700, isBaseline: false,
};

describe('ApplyBanked', () => {
  it('should apply banked surplus to a deficit ship', async () => {
    const routeRepo = {
      findAll: jest.fn(),
      findByRouteId: jest.fn().mockResolvedValue(route),
      findBaseline: jest.fn(),
      setBaseline: jest.fn(),
      findNonBaseline: jest.fn(),
    };
    const complianceRepo = {
      upsert: jest.fn(),
      findByShipAndYear: jest.fn(),
    };
    const bankRepo = {
      findByShipAndYear: jest.fn(),
      findByShip: jest.fn(),
      getTotalBanked: jest.fn().mockResolvedValue(500000000),
      create: jest.fn(),
      deduct: jest.fn(),
    };

    const applyBanked = new ApplyBanked(routeRepo, complianceRepo, bankRepo);
    const result = await applyBanked.execute('R003', 2025, 200000000);

    expect(result.applied).toBe(200000000);
    expect(result.cbAfter).toBeGreaterThan(result.cbBefore);
    expect(bankRepo.deduct).toHaveBeenCalledWith('R003', 200000000);
  });

  it('should reject if amount exceeds banked total', async () => {
    const routeRepo = {
      findAll: jest.fn(),
      findByRouteId: jest.fn().mockResolvedValue(route),
      findBaseline: jest.fn(),
      setBaseline: jest.fn(),
      findNonBaseline: jest.fn(),
    };
    const complianceRepo = {
      upsert: jest.fn(),
      findByShipAndYear: jest.fn(),
    };
    const bankRepo = {
      findByShipAndYear: jest.fn(),
      findByShip: jest.fn(),
      getTotalBanked: jest.fn().mockResolvedValue(100000),
      create: jest.fn(),
      deduct: jest.fn(),
    };

    const applyBanked = new ApplyBanked(routeRepo, complianceRepo, bankRepo);
    await expect(applyBanked.execute('R003', 2025, 500000000)).rejects.toThrow('Cannot apply');
  });
});
