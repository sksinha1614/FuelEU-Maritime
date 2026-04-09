import { useState, useEffect } from 'react';
import type { Route } from '../../../core/domain/types';
import { routeApi } from '../../infrastructure/apiClient';

export default function RoutesTab() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [vesselFilter, setVesselFilter] = useState('');
  const [fuelFilter, setFuelFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  const fetchRoutes = async () => {
    setLoading(true);
    setError('');
    try {
      const filters: Record<string, string | number> = {};
      if (vesselFilter) filters.vesselType = vesselFilter;
      if (fuelFilter) filters.fuelType = fuelFilter;
      if (yearFilter) filters.year = parseInt(yearFilter, 10);
      const data = await routeApi.getAll(filters);
      setRoutes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch routes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, [vesselFilter, fuelFilter, yearFilter]);

  const handleSetBaseline = async (routeId: string) => {
    try {
      await routeApi.setBaseline(routeId);
      fetchRoutes();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set baseline');
    }
  };

  const vesselTypes = [...new Set(routes.map((r) => r.vesselType))];
  const fuelTypes = [...new Set(routes.map((r) => r.fuelType))];
  const years = [...new Set(routes.map((r) => r.year))];

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Routes</h2>

      <div className="flex gap-4 mb-4 flex-wrap">
        <select
          className="border rounded px-3 py-2 text-sm"
          value={vesselFilter}
          onChange={(e) => setVesselFilter(e.target.value)}
        >
          <option value="">All Vessel Types</option>
          {vesselTypes.map((v) => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
        <select
          className="border rounded px-3 py-2 text-sm"
          value={fuelFilter}
          onChange={(e) => setFuelFilter(e.target.value)}
        >
          <option value="">All Fuel Types</option>
          {fuelTypes.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <select
          className="border rounded px-3 py-2 text-sm"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
        >
          <option value="">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-left p-3 border-b">Route ID</th>
                <th className="text-left p-3 border-b">Vessel Type</th>
                <th className="text-left p-3 border-b">Fuel Type</th>
                <th className="text-left p-3 border-b">Year</th>
                <th className="text-right p-3 border-b">GHG Intensity (gCO2e/MJ)</th>
                <th className="text-right p-3 border-b">Fuel Consumption (t)</th>
                <th className="text-right p-3 border-b">Distance (km)</th>
                <th className="text-right p-3 border-b">Total Emissions (t)</th>
                <th className="text-center p-3 border-b">Baseline</th>
                <th className="text-center p-3 border-b">Action</th>
              </tr>
            </thead>
            <tbody>
              {routes.map((route) => (
                <tr key={route.routeId} className="hover:bg-gray-50">
                  <td className="p-3 border-b font-medium">{route.routeId}</td>
                  <td className="p-3 border-b">{route.vesselType}</td>
                  <td className="p-3 border-b">{route.fuelType}</td>
                  <td className="p-3 border-b">{route.year}</td>
                  <td className="p-3 border-b text-right">{route.ghgIntensity.toFixed(2)}</td>
                  <td className="p-3 border-b text-right">{route.fuelConsumption.toLocaleString()}</td>
                  <td className="p-3 border-b text-right">{route.distance.toLocaleString()}</td>
                  <td className="p-3 border-b text-right">{route.totalEmissions.toLocaleString()}</td>
                  <td className="p-3 border-b text-center">
                    {route.isBaseline ? (
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">Baseline</span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="p-3 border-b text-center">
                    {!route.isBaseline && (
                      <button
                        onClick={() => handleSetBaseline(route.routeId)}
                        className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600"
                      >
                        Set Baseline
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
