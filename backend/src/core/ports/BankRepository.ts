import { BankEntry } from '../domain/Bank';

export interface BankRepository {
  findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]>;
  findByShip(shipId: string): Promise<BankEntry[]>;
  getTotalBanked(shipId: string): Promise<number>;
  create(shipId: string, year: number, amount: number): Promise<BankEntry>;
  deduct(shipId: string, amount: number): Promise<void>;
}
