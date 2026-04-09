export interface PoolMember {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}

export interface Pool {
  id: number;
  year: number;
  members: PoolMember[];
  createdAt: Date;
}

export interface CreatePoolRequest {
  year: number;
  members: { shipId: string; cbBefore: number }[];
}
