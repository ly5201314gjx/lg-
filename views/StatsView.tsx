import React, { useEffect, useState } from 'react';
import { TradeStats } from '../types';
import { MOCK_INITIAL_STATS } from '../constants';
import { simulateLiveStats } from '../services/dataService';
import StatCard from '../components/StatCard';
import { Wallet, PieChart, TrendingUp } from 'lucide-react';

const StatsView: React.FC = () => {
  const [stats, setStats] = useState<TradeStats>(MOCK_INITIAL_STATS);

  useEffect(() => {
    // Simulate updating stats every second to show "Real-time" effect of the quant
    const interval = setInterval(() => {
      setStats(prev => simulateLiveStats(prev));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="pb-20 space-y-5">
      {/* Hero Stats Card */}
      <div className="bg-gradient-to-br from-blue-900 via-gray-900 to-gray-900 p-5 rounded-2xl border border-blue-800/50 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 p-4 opacity-10">
            <Wallet size={80} className="text-blue-200" />
        </div>
        <h2 className="text-blue-200 text-xs font-bold uppercase tracking-widest mb-2 flex items-center">
            <TrendingUp size={14} className="mr-1" /> 总净利润 (Net Profit)
        </h2>
        <div className="flex items-baseline space-x-2 z-10 relative">
          <span className="text-4xl font-mono font-bold text-white tracking-tight">
            ${stats.totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="flex items-center space-x-3 mt-3">
             <div className="px-2 py-1 bg-emerald-500/20 rounded border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                 盈利因子 {stats.profitFactor} PF
             </div>
             <div className="text-xs text-gray-400">
                初始入金: <span className="text-gray-300">${stats.initialDeposit.toLocaleString()}</span>
             </div>
        </div>
      </div>

      {/* Floating Profit/Loss */}
      <div className="bg-gray-850 p-4 rounded-xl border border-gray-800 shadow-sm flex justify-between items-center">
         <div>
            <div className="text-xs text-gray-500 font-bold uppercase mb-1">最大浮动盈亏 (Max Float P/L)</div>
            <div className="text-sm font-mono text-gray-300">
                <span className="text-emerald-400">+{stats.maxFloatingProfit.toFixed(0)}</span> / <span className="text-rose-400">{stats.maxFloatingLoss.toFixed(0)}</span> USD
            </div>
         </div>
         <div className="h-8 w-[1px] bg-gray-700"></div>
         <div className="text-right">
             <div className="text-xs text-gray-500 font-bold uppercase mb-1">手续费 (Fees)</div>
             <div className="text-sm font-mono text-rose-300">-${stats.totalFees.toFixed(2)}</div>
         </div>
      </div>

      {/* Grid Stats */}
      <div>
        <h3 className="text-gray-400 text-xs font-bold mb-3 px-1 flex items-center">
            <PieChart size={14} className="mr-2 text-blue-500" />
            详细交易数据 (Detailed Statistics)
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
            <StatCard label="当前持仓 (Open Pos)" value={stats.openPositions} />
            <StatCard label="总交易次数 (Total)" value={stats.totalTrades} />
            
            <StatCard label="胜率 (Win Rate)" value={`${stats.winRate.toFixed(1)}%`} trend={stats.winRate > 50 ? 'up' : 'down'} />
            <StatCard label="平均盈利 (Avg Win)" value={stats.avgWin} isCurrency trend="up" />
            
            <StatCard label="盈利次数 (Win #)" value={stats.winCount} trend="up" />
            <StatCard label="亏损次数 (Loss #)" value={stats.lossCount} trend="down" />
            
            <StatCard label="平均亏损 (Avg Loss)" value={stats.avgLoss} isCurrency trend="down" />
            <StatCard label="最大单笔盈利" value={stats.maxProfit} isCurrency trend="up" />
            
            <StatCard label="做多次数 (Long)" value={stats.longCount} />
            <StatCard label="做空次数 (Short)" value={stats.shortCount} />

            <div className="col-span-2">
                <StatCard label="最大单笔亏损" value={stats.maxLoss} isCurrency trend="down" />
            </div>

            <StatCard label="平均持仓 (盈利单)" value={stats.avgHoldTimeProfit} />
            <StatCard label="平均持仓 (亏损单)" value={stats.avgHoldTimeLoss} />
        </div>
      </div>
    </div>
  );
};

export default StatsView;