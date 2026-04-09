import { ComputeCB } from '../../src/core/application/ComputeCB';
import { RouteRepository } from '../../src/core/ports/RouteRepository';
import { ComplianceRepository } from '../../src/core/ports/ComplianceRepository';
import { Route } from '../../src/core/domain/Route';

const mockRoute: Route = {
  id: 1,
  routeId: 'R001',
  vesselType: 'Container',
  fuelType: 'HFO',
  year: 2024,
  ghgIntensity: 91.0,
  fuelConsumption: 5000,
  distance: 12000,
  totalEmissions: 4500,
  isBaseline: true,
};

function createMockRouteRepo(route: Route | null): RouteRepository {
  return {
    findAll: jest.fn(),
    findByRouteId: jest.fn().mockResolvedValue(route),
    findBaseline: jest.fn(),
    setBaseline: jest.fn(),
    findNonBaseline: jest.fn(),
  };
}

function createMockComplianceRepo(): ComplianceRepository {
  return {
    upsert: jest.fn(),
    findByShipAndYear: jest.fn(),
  };
}

describe('ComputeCB', () => {
  it('should compute positive CB for a ship below target', async () => {
    const route: Route = { ...mockRoute, routeId: 'R002', ghgIntensity: 88.0, fuelConsumption: 4800 };
    const routeRepo = createMockRouteRepo(route);
    const complianceRepo = createMockComplianceRepo();
    const computeCB = new ComputeCB(routeRepo, complianceRepo);

    const result = await computeCB.execute('R002', 2025);

    // target = 89.3368, actual = 88.0
    // energy = 4800 * 41000 = 196,800,000 MJ
    // CB = (89.3368 - 88.0) * 196800000 = 1.3368 * 196800000 = 263,082,240
    expect(result.cb).toBeCloseTo(263082240, -2);
    expect(result.target).toBe(89.3368);
    expect(result.energyMJ).toBe(196800000);
    expect(complianceRepo.upsert).toHaveBeenCalledWith('R002', 2025, expect.any(Number));
  });

  it('should compute negative CB for a ship above target', async () => {
    const route: Route = { ...mockRoute, routeId: 'R003', ghgIntensity: 93.5, fuelConsumption: 5100 };
    const routeRepo = createMockRouteRepo(route);
    const complianceRepo = createMockComplianceRepo();
    const computeCB = new ComputeCB(routeRepo, complianceRepo);

    const result = await computeCB.execute('R003', 2025);

    // target = 89.3368, actual = 93.5
    // energy = 5100 * 41000 = 209,100,000 MJ
    // CB = (89.3368 - 93.5) * 209100000 = -4.1632 * 209100000 = -870,525,120
    expect(result.cb).toBeCloseTo(-870525120, -2);
    expect(result.cb).toBeLessThan(0);
  });

  it('should throw for non-existent ship', async () => {
    const routeRepo = createMockRouteRepo(null);
    const complianceRepo = createMockComplianceRepo();
    const computeCB = new ComputeCB(routeRepo, complianceRepo);

    await expect(computeCB.execute('FAKE', 2025)).rejects.toThrow('not found');
  });
});
