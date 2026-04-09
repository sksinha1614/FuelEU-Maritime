import { Pool, PoolMember } from '../domain/Pool';

export interface PoolRepository {
  create(year: number, members: Omit<PoolMember, 'id'>[]): Promise<Pool>;
  findByYear(year: number): Promise<Pool[]>;
}
