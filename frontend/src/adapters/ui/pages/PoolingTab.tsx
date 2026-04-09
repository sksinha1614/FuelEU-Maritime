import { useState } from 'react';
import type { AdjustedCB, Pool } from '../../../core/domain/types';
import { complianceApi, poolingApi } from '../../infrastructure/apiClient';

export default function PoolingTab() {
  const [year, setYear] = useState(2025);
  const [ships, setShips] = useState<AdjustedCB[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pool, setPool] = useState<Pool | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchAdjustedCB = async () => {
    setLoading(true);
    setError('');
    setPool(null);
    try {
      const data = await complianceApi.getAdjustedCB(year);
      setShips(data);
      setSelected(new Set(data.map((s) => s.shipId)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch adjusted CB');
    } finally {
      setLoading(false);
    }
  };

  const toggleShip = (shipId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(shipId)) next.delete(shipId);
      else next.add(shipId);
      return next;
    });
  };

  const selectedShips = ships.filter((s) => selected.has(s.shipId));
  const poolSum = selectedShips.reduce((sum, s) => sum + s.adjustedCB, 0);
  const isValid = selectedShips.length >= 2 && poolSum >= 0;

  const handleCreatePool = async () => {
    setError('');
    try {
      const members = selectedShips.map((s) => ({
        shipId: s.shipId,
        cbBefore: s.adjustedCB,
      }));
      const result = await poolingApi.create(year, members);
      setPool(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create pool');
    }
  };

  const formatCB = (val: number) => {
    const millions = val / 1_000_000;
    return `${millions.toFixed(2)} M`;
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Pooling (Article 21)</h2>

      <div className="flex gap-4 mb-4 items-end">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Year</label>
          <input
            type="number"
            className="border rounded px-3 py-2 text-sm w-24"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value, 10))}
          />
        </div>
        <button
          onClick={fetchAdjustedCB}
          className="bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600"
        >
          Fetch Ships
        </button>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

      {loading && <p className="text-gray-500">Loading...</p>}

      {ships.length > 0 && (
        <div className="space-y-4">
          <div className={`rounded-lg p-4 text-center font-bold text-lg ${
            poolSum >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            Pool Sum: {formatCB(poolSum)} gCO2eq
            {poolSum >= 0 ? ' (Valid)' : ' (Invalid - must be >= 0)'}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-center p-3 border-b">Include</th>
                  <th className="text-left p-3 border-b">Ship ID</th>
                  <th className="text-right p-3 border-b">Initial CB</th>
                  <th className="text-right p-3 border-b">Banked Surplus</th>
                  <th className="text-right p-3 border-b">Adjusted CB</th>
                  <th className="text-center p-3 border-b">Status</th>
                </tr>
              </thead>
              <tbody>
                {ships.map((s) => (
                  <tr key={s.shipId} className="hover:bg-gray-50">
                    <td className="p-3 border-b text-center">
                      <input
                        type="checkbox"
                        checked={selected.has(s.shipId)}
                        onChange={() => toggleShip(s.shipId)}
                      />
                    </td>
                    <td className="p-3 border-b font-medium">{s.shipId}</td>
                    <td className="p-3 border-b text-right">{formatCB(s.initialCB)}</td>
                    <td className="p-3 border-b text-right">{formatCB(s.bankedSurplus)}</td>
                    <td className={`p-3 border-b text-right font-semibold ${
                      s.adjustedCB >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCB(s.adjustedCB)}
                    </td>
                    <td className="p-3 border-b text-center">
                      {s.adjustedCB >= 0 ? (
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">Surplus</span>
                      ) : (
                        <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">Deficit</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={handleCreatePool}
            disabled={!isValid}
            className={`px-6 py-2 rounded text-sm text-white font-medium ${
              isValid
                ? 'bg-purple-500 hover:bg-purple-600'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            Create Pool
          </button>

          {pool && (
            <div className="bg-white rounded-lg shadow p-4 mt-4">
              <h3 className="font-medium mb-3">Pool #{pool.id} — Allocation Result</h3>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left p-3 border-b">Ship ID</th>
                    <th className="text-right p-3 border-b">CB Before</th>
                    <th className="text-right p-3 border-b">CB After</th>
                    <th className="text-right p-3 border-b">Change</th>
                  </tr>
                </thead>
                <tbody>
                  {pool.members.map((m) => (
                    <tr key={m.shipId} className="hover:bg-gray-50">
                      <td className="p-3 border-b font-medium">{m.shipId}</td>
                      <td className={`p-3 border-b text-right ${m.cbBefore >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCB(m.cbBefore)}
                      </td>
                      <td className={`p-3 border-b text-right font-semibold ${m.cbAfter >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCB(m.cbAfter)}
                      </td>
                      <td className="p-3 border-b text-right text-blue-600">
                        {formatCB(m.cbAfter - m.cbBefore)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
