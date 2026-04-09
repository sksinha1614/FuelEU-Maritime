import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { ComparisonResponse } from '../../../core/domain/types';
import { routeApi } from '../../infrastructure/apiClient';
import { TARGET_GHG_INTENSITY_2025 } from '../../../shared/constants';

export default function CompareTab() {
  const [data, setData] = useState<ComparisonResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const result = await routeApi.getComparison();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch comparison');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <p className="text-gray-500">Loading...</p>;
  if (error) return <div className="bg-red-100 text-red-700 p-3 rounded">{error}</div>;
  if (!data) return null;

  const chartData = [
    {
      name: `${data.baseline.routeId} (Baseline)`,
      ghgIntensity: data.baseline.ghgIntensity,
    },
    ...data.comparisons.map((c) => ({
      name: c.routeId,
      ghgIntensity: c.ghgIntensity,
    })),
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Compare Routes</h2>

      <div className="mb-6 bg-white rounded-lg shadow p-4">
        <h3 className="text-sm font-medium text-gray-500 mb-3">
          GHG Intensity Comparison (Target: {TARGET_GHG_INTENSITY_2025} gCO2e/MJ)
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[80, 100]} />
            <Tooltip />
            <Legend />
            <ReferenceLine
              y={TARGET_GHG_INTENSITY_2025}
              stroke="#ef4444"
              strokeDasharray="5 5"
              label={{ value: 'Target', position: 'right', fill: '#ef4444' }}
            />
            <Bar dataKey="ghgIntensity" name="GHG Intensity" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left p-3 border-b">Route ID</th>
              <th className="text-left p-3 border-b">Vessel / Fuel</th>
              <th className="text-right p-3 border-b">GHG Intensity</th>
              <th className="text-right p-3 border-b">Baseline GHG</th>
              <th className="text-right p-3 border-b">% Difference</th>
              <th className="text-center p-3 border-b">Compliant</th>
            </tr>
          </thead>
          <tbody>
            {data.comparisons.map((c) => (
              <tr key={c.routeId} className="hover:bg-gray-50">
                <td className="p-3 border-b font-medium">{c.routeId}</td>
                <td className="p-3 border-b">{c.vesselType} / {c.fuelType}</td>
                <td className="p-3 border-b text-right">{c.ghgIntensity.toFixed(2)}</td>
                <td className="p-3 border-b text-right">{c.baselineGhgIntensity.toFixed(2)}</td>
                <td className={`p-3 border-b text-right ${c.percentDiff < 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {c.percentDiff > 0 ? '+' : ''}{c.percentDiff.toFixed(2)}%
                </td>
                <td className="p-3 border-b text-center text-lg">
                  {c.compliant ? <span className="text-green-600">&#10003;</span> : <span className="text-red-600">&#10007;</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
