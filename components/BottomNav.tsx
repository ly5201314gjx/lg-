import React from 'react';
import { Tab } from '../types';
import { Activity, BarChart2, Settings, Briefcase } from 'lucide-react';

interface BottomNavProps {
  currentTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onTabChange }) => {
  const navItems = [
    { id: Tab.MARKET, label: '实时指标', icon: Activity },
    { id: Tab.STATS, label: '实时数据', icon: BarChart2 },
    { id: Tab.POSITIONS, label: '交易持仓', icon: Briefcase },
    { id: Tab.SETTINGS, label: '系统设置', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur border-t border-gray-800 pb-safe pt-2 px-4 z-50">
      <div className="flex justify-between items-center max-w-md mx-auto h-16">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center justify-center w-full space-y-1 transition-all duration-200 ${
                isActive ? 'text-blue-500 scale-105' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;