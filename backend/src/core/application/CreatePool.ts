import { Pool, CreatePoolRequest, PoolMember } from '../domain/Pool';
import { PoolRepository } from '../ports/PoolRepository';

export class CreatePool {
  constructor(private poolRepo: PoolRepository) {}

  async execute(request: CreatePoolRequest): Promise<Pool> {
    const { year, members } = request;

    if (members.length < 2) {
      throw new Error('A pool must have at least 2 members');
    }

    const totalCB = members.reduce((sum, m) => sum + m.cbBefore, 0);
    if (totalCB < 0) {
      throw new Error(
        `Pool invalid: total compliance balance is ${totalCB} gCO2eq (must be >= 0)`
      );
    }

    // Greedy allocation: sort by CB descending, transfer surplus to deficits
    const allocated = this.allocate(members);

    return this.poolRepo.create(year, allocated);
  }

  private allocate(
    members: { shipId: string; cbBefore: number }[]
  ): PoolMember[] {
    // Separate surplus and deficit ships
    const result: PoolMember[] = members.map((m) => ({
      shipId: m.shipId,
      cbBefore: m.cbBefore,
      cbAfter: m.cbBefore,
    }));

    // Sort: surplus ships first (descending), then deficit ships
    const surplusShips = result
      .filter((m) => m.cbAfter > 0)
      .sort((a, b) => b.cbAfter - a.cbAfter);
    const deficitShips = result
      .filter((m) => m.cbAfter < 0)
      .sort((a, b) => a.cbAfter - b.cbAfter); // most negative first

    // Greedy transfer: surplus ships donate to deficit ships
    for (const deficit of deficitShips) {
      const needed = -deficit.cbAfter; // positive amount needed
      let remaining = needed;

      for (const surplus of surplusShips) {
        if (remaining <= 0) break;
        if (surplus.cbAfter <= 0) continue;

        const transfer = Math.min(surplus.cbAfter, remaining);
        surplus.cbAfter -= transfer;
        deficit.cbAfter += transfer;
        remaining -= transfer;
      }
    }

    // Validate constraints
    for (const m of result) {
      const original = members.find((o) => o.shipId === m.shipId)!;
      // Deficit ship cannot exit worse
      if (original.cbBefore < 0 && m.cbAfter < original.cbBefore) {
        throw new Error(
          `Allocation error: ${m.shipId} exits with worse deficit (${m.cbAfter}) than entry (${original.cbBefore})`
        );
      }
      // Surplus ship cannot exit negative
      if (original.cbBefore >= 0 && m.cbAfter < 0) {
        throw new Error(
          `Allocation error: ${m.shipId} entered with surplus (${original.cbBefore}) but exits negative (${m.cbAfter})`
        );
      }
    }

    return result;
  }
}
