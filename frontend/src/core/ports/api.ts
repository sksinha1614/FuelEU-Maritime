import type {
  Route,
  ComparisonResponse,
  ComplianceBalance,
  AdjustedCB,
  BankEntry,
  BankApplication,
  Pool,
} from '../domain/types';

export interface IRouteApi {
  getAll(filters?: { vesselType?: string; fuelType?: string; year?: number }): Promise<Route[]>;
  setBaseline(routeId: string): Promise<Route>;
  getComparison(): Promise<ComparisonResponse>;
}

export interface IComplianceApi {
  getCB(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(year: number, shipId?: string): Promise<AdjustedCB[]>;
}

export interface IBankingApi {
  getRecords(shipId: string, year?: number): Promise<BankEntry[]>;
  bank(shipId: string, year: number): Promise<BankEntry>;
  apply(shipId: string, year: number, amount: number): Promise<BankApplication>;
}

export interface IPoolingApi {
  create(year: number, members: { shipId: string; cbBefore: number }[]): Promise<Pool>;
}
