import { ComplianceBalance } from '../domain/Compliance';

export interface ComplianceRepository {
  upsert(shipId: string, year: number, cbGco2eq: number): Promise<void>;
  findByShipAndYear(shipId: string, year: number): Promise<{ cbGco2eq: number } | null>;
}
