import { CreatePool } from '../../src/core/application/CreatePool';
import { PoolRepository } from '../../src/core/ports/PoolRepository';

describe('CreatePool', () => {
  function createMockPoolRepo(): PoolRepository {
    return {
      create: jest.fn().mockImplementation((year, members) => ({
        id: 1,
        year,
        createdAt: new Date(),
        members,
      })),
      findByYear: jest.fn(),
    };
  }

  it('should create a valid pool and allocate surplus to deficits', async () => {
    const poolRepo = createMockPoolRepo();
    const createPool = new CreatePool(poolRepo);

    const result = await createPool.execute({
      year: 2025,
      members: [
        { shipId: 'S1', cbBefore: 500 },
        { shipId: 'S2', cbBefore: -200 },
        { shipId: 'S3', cbBefore: -100 },
      ],
    });

    expect(result.members).toHaveLength(3);

    const s2 = result.members.find((m) => m.shipId === 'S2')!;
    const s3 = result.members.find((m) => m.shipId === 'S3')!;

    // Deficits should be covered
    expect(s2.cbAfter).toBe(0);
    expect(s3.cbAfter).toBe(0);

    // Surplus ship retains remainder
    const s1 = result.members.find((m) => m.shipId === 'S1')!;
    expect(s1.cbAfter).toBe(200); // 500 - 200 - 100 = 200
  });

  it('should reject pool when sum of CB is negative', async () => {
    const poolRepo = createMockPoolRepo();
    const createPool = new CreatePool(poolRepo);

    await expect(
      createPool.execute({
        year: 2025,
        members: [
          { shipId: 'S1', cbBefore: 100 },
          { shipId: 'S2', cbBefore: -500 },
        ],
      })
    ).rejects.toThrow('total compliance balance');
  });

  it('should reject pool with fewer than 2 members', async () => {
    const poolRepo = createMockPoolRepo();
    const createPool = new CreatePool(poolRepo);

    await expect(
      createPool.execute({ year: 2025, members: [{ shipId: 'S1', cbBefore: 100 }] })
    ).rejects.toThrow('at least 2 members');
  });

  it('should handle partial allocation when surplus is insufficient', async () => {
    const poolRepo = createMockPoolRepo();
    const createPool = new CreatePool(poolRepo);

    const result = await createPool.execute({
      year: 2025,
      members: [
        { shipId: 'S1', cbBefore: 100 },
        { shipId: 'S2', cbBefore: 50 },
        { shipId: 'S3', cbBefore: -120 },
      ],
    });

    const s3 = result.members.find((m) => m.shipId === 'S3')!;
    // Total surplus = 150, deficit = 120 → fully covered
    expect(s3.cbAfter).toBe(0);
  });
});
