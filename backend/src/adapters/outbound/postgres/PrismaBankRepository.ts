import { PrismaClient } from '@prisma/client';
import { BankEntry } from '../../../core/domain/Bank';
import { BankRepository } from '../../../core/ports/BankRepository';

export class PrismaBankRepository implements BankRepository {
  constructor(private prisma: PrismaClient) {}

  async findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]> {
    return this.prisma.bankEntry.findMany({
      where: { shipId, year },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByShip(shipId: string): Promise<BankEntry[]> {
    return this.prisma.bankEntry.findMany({
      where: { shipId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTotalBanked(shipId: string): Promise<number> {
    const result = await this.prisma.bankEntry.aggregate({
      where: { shipId },
      _sum: { amountGco2eq: true },
    });
    return result._sum.amountGco2eq ?? 0;
  }

  async create(shipId: string, year: number, amount: number): Promise<BankEntry> {
    return this.prisma.bankEntry.create({
      data: { shipId, year, amountGco2eq: amount },
    });
  }

  async deduct(shipId: string, amount: number): Promise<void> {
    // Create a negative bank entry to represent deduction
    await this.prisma.bankEntry.create({
      data: { shipId, year: new Date().getFullYear(), amountGco2eq: -amount },
    });
  }
}
