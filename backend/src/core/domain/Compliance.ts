export interface ComplianceBalance {
  shipId: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  energyMJ: number;
  target: number;
  cb: number; // gCO2eq — positive = surplus, negative = deficit
}

export interface AdjustedComplianceBalance {
  shipId: string;
  year: number;
  initialCB: number;
  bankedSurplus: number;
  adjustedCB: number;
}
