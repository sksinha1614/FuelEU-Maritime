import { useState } from 'react';
import type { ComplianceBalance, BankApplication } from '../../../core/domain/types';
import { complianceApi, bankingApi } from '../../infrastructure/apiClient';

export default function BankingTab() {
  const [shipId, setShipId] = useState('R002');
  const [year, setYear] = useState(2025);
  const [cb, setCb] = useState<ComplianceBalance | null>(null);
  const [bankResult, setBankResult] = useState<BankApplication | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [applyAmount, setApplyAmount] = useState('');

  const fetchCB = async () => {
    setLoading(true);
    setError('');
    setBankResult(null);
    try {
      const result = await complianceApi.getCB(shipId, year);
      setCb(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch CB');
    } finally {
      setLoading(false);
    }
  };

  const handleBank = async () => {
    setError('');
    try {
      await bankingApi.bank(shipId, year);
      setError('');
      fetchCB();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to bank surplus');
    }
  };

  const handleApply = async () => {
    setError('');
    try {
      const amount = parseFloat(applyAmount);
      if (isNaN(amount) || amount <= 0) {
        setError('Enter a valid positive amount');
        return;
      }
      const result = await bankingApi.apply(shipId, year, amount);
      setBankResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply banked surplus');
    }
  };

  const formatCB = (val: number) => {
    const millions = val / 1_000_000;
    return `${millions.toFixed(2)} M gCO2eq`;
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Banking (Article 20)</h2>

      <div className="flex gap-4 mb-4 items-end flex-wrap">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Ship ID</label>
          <input
            className="border rounded px-3 py-2 text-sm w-32"
            value={shipId}
            onChange={(e) => setShipId(e.target.value)}
          />
        </div>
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
          onClick={fetchCB}
          className="bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600"
        >
          Fetch CB
        </button>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

      {loading && <p className="text-gray-500">Loading...</p>}

      {cb && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <p className="text-sm text-gray-500">Ship</p>
              <p className="text-lg font-semibold">{cb.shipId}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <p className="text-sm text-gray-500">GHG Intensity</p>
              <p className="text-lg font-semibold">{cb.ghgIntensity.toFixed(2)} gCO2e/MJ</p>
            </div>
            <div className={`rounded-lg shadow p-4 ${cb.cb >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
              <p className="text-sm text-gray-500">Compliance Balance</p>
              <p className={`text-lg font-bold ${cb.cb >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                {formatCB(cb.cb)} {cb.cb >= 0 ? '(Surplus)' : '(Deficit)'}
              </p>
            </div>
          </div>

          <div className="flex gap-4 flex-wrap items-end">
            <button
              onClick={handleBank}
              disabled={cb.cb <= 0}
              className={`px-4 py-2 rounded text-sm text-white ${
                cb.cb > 0
                  ? 'bg-green-500 hover:bg-green-600'
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              Bank Surplus
            </button>

            <div className="flex gap-2 items-end">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Amount (gCO2eq)</label>
                <input
                  className="border rounded px-3 py-2 text-sm w-48"
                  value={applyAmount}
                  onChange={(e) => setApplyAmount(e.target.value)}
                  placeholder="e.g. 100000000"
                />
              </div>
              <button
                onClick={handleApply}
                className="bg-orange-500 text-white px-4 py-2 rounded text-sm hover:bg-orange-600"
              >
                Apply Banked
              </button>
            </div>
          </div>

          {bankResult && (
            <div className="bg-white rounded-lg shadow p-4 mt-4">
              <h3 className="font-medium mb-3">Bank Application Result</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-500">CB Before</p>
                  <p className="font-semibold">{formatCB(bankResult.cbBefore)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Applied</p>
                  <p className="font-semibold text-blue-600">+{formatCB(bankResult.applied)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">CB After</p>
                  <p className={`font-bold ${bankResult.cbAfter >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                    {formatCB(bankResult.cbAfter)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
