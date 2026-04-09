import type {
  Route,
  ComparisonResponse,
  ComplianceBalance,
  AdjustedCB,
  BankEntry,
  BankApplication,
  Pool,
} from '../../core/domain/types';
import type { IRouteApi, IComplianceApi, IBankingApi, IPoolingApi } from '../../core/ports/api';

const BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || 'Request failed');
  }
  return res.json();
}

export const routeApi: IRouteApi = {
  getAll(filters) {
    const params = new URLSearchParams();
    if (filters?.vesselType) params.set('vesselType', filters.vesselType);
    if (filters?.fuelType) params.set('fuelType', filters.fuelType);
    if (filters?.year) params.set('year', String(filters.year));
    const qs = params.toString();
    return request<Route[]>(`/routes${qs ? `?${qs}` : ''}`);
  },
  setBaseline(routeId) {
    return request<Route>(`/routes/${routeId}/baseline`, { method: 'POST' });
  },
  getComparison() {
    return request<ComparisonResponse>('/routes/comparison');
  },
};

export const complianceApi: IComplianceApi = {
  getCB(shipId, year) {
    return request<ComplianceBalance>(`/compliance/cb?shipId=${shipId}&year=${year}`);
  },
  getAdjustedCB(year, shipId?) {
    const params = shipId ? `?shipId=${shipId}&year=${year}` : `?year=${year}`;
    return request<AdjustedCB[]>(`/compliance/adjusted-cb${params}`).then((data) =>
      Array.isArray(data) ? data : [data]
    );
  },
};

export const bankingApi: IBankingApi = {
  getRecords(shipId, year?) {
    const params = year ? `?shipId=${shipId}&year=${year}` : `?shipId=${shipId}`;
    return request<BankEntry[]>(`/banking/records${params}`);
  },
  bank(shipId, year) {
    return request<BankEntry>('/banking/bank', {
      method: 'POST',
      body: JSON.stringify({ shipId, year }),
    });
  },
  apply(shipId, year, amount) {
    return request<BankApplication>('/banking/apply', {
      method: 'POST',
      body: JSON.stringify({ shipId, year, amount }),
    });
  },
};

export const poolingApi: IPoolingApi = {
  create(year, members) {
    return request<Pool>('/pools', {
      method: 'POST',
      body: JSON.stringify({ year, members }),
    });
  },
};
