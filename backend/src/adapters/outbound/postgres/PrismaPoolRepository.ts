import { PrismaClient } from '@prisma/client';
import { Pool, PoolMember } from '../../../core/domain/Pool';
import { PoolRepository } from '../../../core/ports/PoolRepository';

export class PrismaPoolRepository implements PoolRepository {
  constructor(private prisma: PrismaClient) {}

  async create(year: number, members: Omit<PoolMember, 'id'>[]): Promise<Pool> {
    const pool = await this.prisma.pool.create({
      data: {
        year,
        members: {
          create: members.map((m) => ({
            shipId: m.shipId,
            cbBefore: m.cbBefore,
            cbAfter: m.cbAfter,
          })),
        },
      },
      include: { members: true },
    });

    return {
      id: pool.id,
      year: pool.year,
      createdAt: pool.createdAt,
      members: pool.members.map((m) => ({
        shipId: m.shipId,
        cbBefore: m.cbBefore,
        cbAfter: m.cbAfter,
      })),
    };
  }

  async findByYear(year: number): Promise<Pool[]> {
    const pools = await this.prisma.pool.findMany({
      where: { year },
      include: { members: true },
      orderBy: { createdAt: 'desc' },
    });

    return pools.map((p) => ({
      id: p.id,
      year: p.year,
      createdAt: p.createdAt,
      members: p.members.map((m) => ({
        shipId: m.shipId,
        cbBefore: m.cbBefore,
        cbAfter: m.cbAfter,
      })),
    }));
  }
}
