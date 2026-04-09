import { GetComparison } from '../../src/core/application/GetComparison';
import { RouteRepository } from '../../src/core/ports/RouteRepository';
import { Route } from '../../src/core/domain/Route';

const baseline: Route = {
  id: 1, routeId: 'R001', vesselType: 'Container', fuelType: 'HFO',
  year: 2024, ghgIntensity: 91.0, fuelConsumption: 5000, distance: 12000,
  totalEmissions: 4500, isBaseline: true,
};

const others: Route[] = [
  {
    id: 2, routeId: 'R002', vesselType: 'BulkCarrier', fuelType: 'LNG',
    year: 2024, ghgIntensity: 88.0, fuelConsumption: 4800, distance: 11500,
    totalEmissions: 4200, isBaseline: false,
  },
  {
    id: 3, routeId: 'R003', vesselType: 'Tanker', fuelType: 'MGO',
    year: 2024, ghgIntensity: 93.5, fuelConsumption: 5100, distance: 12500,
    totalEmissions: 4700, isBaseline: false,
  },
];

describe('GetComparison', () => {
  it('should return comparisons with correct percentDiff and compliance', async () => {
    const routeRepo: RouteRepository = {
      findAll: jest.fn(),
      findByRouteId: jest.fn(),
      findBaseline: jest.fn().mockResolvedValue(baseline),
      setBaseline: jest.fn(),
      findNonBaseline: jest.fn().mockResolvedValue(others),
    };

    const getComparison = new GetComparison(routeRepo);
    const result = await getComparison.execute();

    expect(result.baseline.routeId).toBe('R001');
    expect(result.comparisons).toHaveLength(2);

    // R002: 88.0 / 91.0 - 1 = -3.30%
    expect(result.comparisons[0].percentDiff).toBeCloseTo(-3.30, 1);
    expect(result.comparisons[0].compliant).toBe(true); // 88.0 <= 89.3368

    // R003: 93.5 / 91.0 - 1 = 2.75%
    expect(result.comparisons[1].percentDiff).toBeCloseTo(2.75, 1);
    expect(result.comparisons[1].compliant).toBe(false); // 93.5 > 89.3368
  });

  it('should throw when no baseline is set', async () => {
    const routeRepo: RouteRepository = {
      findAll: jest.fn(),
      findByRouteId: jest.fn(),
      findBaseline: jest.fn().mockResolvedValue(null),
      setBaseline: jest.fn(),
      findNonBaseline: jest.fn(),
    };

    const getComparison = new GetComparison(routeRepo);
    await expect(getComparison.execute()).rejects.toThrow('No baseline');
  });
});
