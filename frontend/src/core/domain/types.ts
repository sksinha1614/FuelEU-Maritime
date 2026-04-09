export interface Route {
  id: number;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline: boolean;
}

export interface RouteComparison {
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  baselineGhgIntensity: number;
  percentDiff: number;
  compliant: boolean;
}

export interface ComparisonResponse {
  baseline: { routeId: string; ghgIntensity: number };
  comparisons: RouteComparison[];
}

export interface ComplianceBalance {
  shipId: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  energyMJ: number;
  target: number;
  cb: number;
}

export interface AdjustedCB {
  shipId: string;
  year: number;
  initialCB: number;
  bankedSurplus: number;
  adjustedCB: number;
}

export interface BankEntry {
  id: number;
  shipId: string;
  year: number;
  amountGco2eq: number;
  createdAt: string;
}

export interface BankApplication {
  cbBefore: number;
  applied: number;
  cbAfter: number;
}

export interface PoolMember {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}

export interface Pool {
  id: number;
  year: number;
  members: PoolMember[];
  createdAt: string;
}
