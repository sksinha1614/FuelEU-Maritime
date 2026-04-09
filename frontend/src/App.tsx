import { useState } from 'react';
import RoutesTab from './adapters/ui/pages/RoutesTab';
import CompareTab from './adapters/ui/pages/CompareTab';
import BankingTab from './adapters/ui/pages/BankingTab';
import PoolingTab from './adapters/ui/pages/PoolingTab';

const tabs = ['Routes', 'Compare', 'Banking', 'Pooling'] as const;
type Tab = typeof tabs[number];

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('Routes');

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">FuelEU Maritime Compliance Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Regulation (EU) 2023/1805 — GHG Intensity Monitoring & Flexibility Mechanisms
          </p>
        </div>
      </header>

      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'Routes' && <RoutesTab />}
        {activeTab === 'Compare' && <CompareTab />}
        {activeTab === 'Banking' && <BankingTab />}
        {activeTab === 'Pooling' && <PoolingTab />}
      </main>
    </div>
  );
}

export default App;
