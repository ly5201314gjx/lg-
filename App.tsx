import React, { useState, useEffect } from 'react';
import Login from './Login';
import BottomNav from './components/BottomNav';
import MarketView from './views/MarketView';
import StatsView from './views/StatsView';
import PositionsView from './views/PositionsView';
import SettingsView from './views/SettingsView';
import { Tab } from './types';
import { Activity } from 'lucide-react';
import { initRealTimeConnection } from './services/dataService';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentTab, setCurrentTab] = useState<Tab>(Tab.MARKET);

  // Initialize Data Stream when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      initRealTimeConnection();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 font-sans selection:bg-blue-500/30">
      <div className="max-w-md mx-auto min-h-screen relative bg-gray-950 shadow-2xl">
        
        {/* Top Status Bar (Simulated Mobile Header) */}
        <div className="sticky top-0 z-40 bg-gray-950/90 backdrop-blur-md border-b border-gray-800 px-4 py-3 flex justify-between items-center">
            <div className="flex items-center space-x-2">
                <div className="relative">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <div className="absolute top-0 left-0 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping opacity-75"></div>
                </div>
                <span className="text-xs font-bold tracking-widest text-emerald-500">量化引擎运行中</span>
            </div>
            <div className="flex items-center space-x-2">
               <Activity size={14} className="text-gray-600" />
               <div className="text-xs font-mono text-gray-500">v2.5.0 Live</div>
            </div>
        </div>

        {/* Content Area */}
        <main className="p-4">
          {currentTab === Tab.MARKET && <MarketView />}
          {currentTab === Tab.STATS && <StatsView />}
          {currentTab === Tab.POSITIONS && <PositionsView />}
          {currentTab === Tab.SETTINGS && <SettingsView />}
        </main>

        {/* Navigation */}
        <BottomNav currentTab={currentTab} onTabChange={setCurrentTab} />
      </div>
    </div>
  );
};

export default App;