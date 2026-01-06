import React, { useState, useEffect } from 'react';
import { getActivePositions, updatePosition } from '../services/dataService';
import { LivePosition, AssetType } from '../types';
import { Clock, TrendingUp, TrendingDown, X, DollarSign, ShieldAlert, Percent, Box, Layers, Monitor } from 'lucide-react';

const PositionsView: React.FC = () => {
  const [positions, setPositions] = useState<LivePosition[]>([]);
  const [selectedPos, setSelectedPos] = useState<LivePosition | null>(null);

  // High frequency refresh for live PnL
  useEffect(() => {
    const interval = setInterval(() => {
      const active = getActivePositions();
      setPositions(active);
      // Update selected position real-time data if modal is open
      if (selectedPos) {
        const updatedSelected = active.find(p => p.id === selectedPos.id);
        if (updatedSelected) setSelectedPos(updatedSelected);
      }
    }, 500); // 500ms refresh
    return () => clearInterval(interval);
  }, [selectedPos]);

  // Handle Input Changes in Modal
  const handleUpdatePosition = (field: string, value: string) => {
    if (!selectedPos) return;
    const numVal = parseFloat(value);
    
    // Update Local State for responsiveness
    const updated = { ...selectedPos, [field]: isNaN(numVal) ? 0 : numVal };
    setSelectedPos(updated);
    
    // Commit to Service
    updatePosition(selectedPos.id, { [field]: isNaN(numVal) ? 0 : numVal });
  };

  // Helper: Format Duration
  const formatDuration = (ms: number) => {
    const sec = Math.floor(ms / 1000);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h}h ${m}m ${s}s`;
  };

  // Helper: Format Money
  const fmtMoney = (val: number, decimals = 2) => val.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  // Calculation Helpers for Modal
  const calcProjectedPnL = (pos: LivePosition, targetPrice: number | null) => {
    if (!targetPrice) return 0;
    let multiplier = pos.asset === AssetType.GOLD ? 100 : (1000 / pos.currentPrice);
    if (pos.direction === 'Long') {
      return (targetPrice - pos.openPrice) * pos.size * multiplier;
    } else {
      return (pos.openPrice - targetPrice) * pos.size * multiplier;
    }
  };

  return (
    <div className="pb-24 pt-2">
      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="text-lg font-bold text-white flex items-center">
            <Layers size={20} className="mr-2 text-blue-500" />
            当前持仓监控
        </h2>
        <span className="text-xs text-gray-500 bg-gray-900 border border-gray-800 px-2 py-1 rounded">
            实时刷新: 0.5s
        </span>
      </div>

      <div className="space-y-3">
        {positions.map((pos) => {
           const isProfit = pos.pnl >= 0;
           return (
             <div 
                key={pos.id} 
                onClick={() => setSelectedPos(pos)}
                className="bg-gray-850 rounded-xl border border-gray-800 p-4 shadow-lg active:scale-[0.98] transition-transform cursor-pointer relative overflow-hidden group"
             >
                {/* Decoration */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${isProfit ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                
                <div className="flex justify-between items-start mb-3 pl-2">
                    <div className="flex items-center space-x-2">
                        <span className="text-lg font-black text-white">{pos.asset === AssetType.GOLD ? 'XAU/USD' : 'USD/JPY'}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${pos.direction === 'Long' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                            {pos.direction}
                        </span>
                    </div>
                    <div className={`text-xl font-mono font-bold ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isProfit ? '+' : ''}{fmtMoney(pos.pnl)}
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pl-2 text-xs">
                    <div>
                        <div className="text-gray-500 mb-0.5">持仓量 (Lots)</div>
                        <div className="font-mono text-gray-300 font-bold">{pos.size}</div>
                    </div>
                    <div>
                        <div className="text-gray-500 mb-0.5">杠杆</div>
                        <div className="font-mono text-gray-300">x{pos.leverage}</div>
                    </div>
                     <div className="text-right">
                        <div className="text-gray-500 mb-0.5">保证金</div>
                        <div className="font-mono text-gray-300">${fmtMoney(pos.margin)}</div>
                    </div>
                </div>
             </div>
           );
        })}
        {positions.length === 0 && (
            <div className="text-center py-20 text-gray-600">
                暂无活跃持仓
            </div>
        )}
      </div>

      {/* --- Detail Modal --- */}
      {selectedPos && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-gray-900 w-full max-w-md rounded-2xl border border-gray-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="bg-gray-850 p-4 border-b border-gray-800 flex justify-between items-center sticky top-0">
                    <div>
                        <div className="flex items-center space-x-2">
                           <h3 className="font-bold text-white text-lg">{selectedPos.asset === AssetType.GOLD ? 'GOLD' : 'USDJPY'} 详情</h3>
                           <span className={`text-xs px-2 py-0.5 rounded font-bold ${selectedPos.direction === 'Long' ? 'bg-emerald-500 text-black' : 'bg-rose-500 text-white'}`}>
                             {selectedPos.direction}
                           </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1 font-mono">{selectedPos.id}</div>
                    </div>
                    <button onClick={() => setSelectedPos(null)} className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 text-gray-400">
                        <X size={20} />
                    </button>
                </div>

                <div className="overflow-y-auto p-5 space-y-6 scrollbar-hide">
                    
                    {/* Big PnL Section */}
                    <div className="text-center space-y-1">
                        <div className="text-xs text-gray-400 font-bold uppercase tracking-widest">当前未结盈亏 (Unrealized PnL)</div>
                        <div className={`text-4xl font-mono font-black tracking-tight ${selectedPos.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                           {selectedPos.pnl >= 0 ? '+' : ''}{fmtMoney(selectedPos.pnl)} <span className="text-sm text-gray-500">USD</span>
                        </div>
                        <div className={`inline-block px-3 py-1 rounded-full text-sm font-bold bg-gray-800 ${selectedPos.roi >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                           ROI: {selectedPos.roi >= 0 ? '+' : ''}{selectedPos.roi.toFixed(2)}%
                        </div>
                    </div>

                    {/* Info Grid */}
                    <div className="grid grid-cols-2 gap-4 bg-gray-800/30 p-4 rounded-xl border border-gray-800">
                        <div>
                            <div className="text-[10px] text-gray-500 uppercase">开仓价格</div>
                            <div className="text-sm font-mono text-white">{fmtMoney(selectedPos.openPrice)}</div>
                        </div>
                         <div>
                            <div className="text-[10px] text-gray-500 uppercase">当前价格</div>
                            <div className="text-sm font-mono text-blue-400 animate-pulse">{fmtMoney(selectedPos.currentPrice)}</div>
                        </div>
                        <div>
                            <div className="text-[10px] text-gray-500 uppercase">开仓时间</div>
                            <div className="text-xs font-mono text-gray-300">{new Date(selectedPos.openTime).toLocaleTimeString()}</div>
                        </div>
                        <div>
                            <div className="text-[10px] text-gray-500 uppercase">持仓时长</div>
                            <div className="text-xs font-mono text-yellow-500 flex items-center">
                                <Clock size={10} className="mr-1" />
                                {formatDuration(selectedPos.duration)}
                            </div>
                        </div>
                        <div>
                            <div className="text-[10px] text-gray-500 uppercase">交易所</div>
                            <div className="text-xs font-mono text-gray-300 flex items-center">
                                <Monitor size={10} className="mr-1" />
                                {selectedPos.platform}
                            </div>
                        </div>
                        <div>
                            <div className="text-[10px] text-gray-500 uppercase">保证金</div>
                            <div className="text-xs font-mono text-gray-300">${fmtMoney(selectedPos.margin)}</div>
                        </div>
                    </div>

                    {/* Risk Management (Editable) */}
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2 text-sm font-bold text-gray-300 border-b border-gray-800 pb-2">
                            <ShieldAlert size={16} className="text-orange-400" />
                            <span>风险管理 (Risk Management)</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            {/* Stop Loss */}
                            <div className="space-y-2">
                                <label className="text-xs text-gray-500 font-bold uppercase">止损价格 (SL)</label>
                                <div className="relative">
                                    <input 
                                        type="number" 
                                        value={selectedPos.slPrice || ''}
                                        onChange={(e) => handleUpdatePosition('slPrice', e.target.value)}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg py-2 pl-2 pr-2 text-sm text-white focus:border-rose-500 focus:outline-none font-mono"
                                        placeholder="未设置"
                                    />
                                </div>
                                <div className="text-[10px] text-rose-400 font-mono">
                                    预期亏损: ${fmtMoney(calcProjectedPnL(selectedPos, selectedPos.slPrice))}
                                </div>
                            </div>

                            {/* Take Profit */}
                            <div className="space-y-2">
                                <label className="text-xs text-gray-500 font-bold uppercase">止盈价格 (TP)</label>
                                <div className="relative">
                                    <input 
                                        type="number" 
                                        value={selectedPos.tpPrice || ''}
                                        onChange={(e) => handleUpdatePosition('tpPrice', e.target.value)}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg py-2 pl-2 pr-2 text-sm text-white focus:border-emerald-500 focus:outline-none font-mono"
                                        placeholder="未设置"
                                    />
                                </div>
                                <div className="text-[10px] text-emerald-400 font-mono">
                                    预期盈利: +${fmtMoney(calcProjectedPnL(selectedPos, selectedPos.tpPrice))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Fees & Economics */}
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2 text-sm font-bold text-gray-300 border-b border-gray-800 pb-2">
                            <DollarSign size={16} className="text-blue-400" />
                            <span>交易成本与回撤 (Economics)</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="text-xs text-gray-500 font-bold uppercase block mb-2">手续费率 (%)</label>
                                <div className="relative">
                                    <Percent size={12} className="absolute left-3 top-2.5 text-gray-500" />
                                    <input 
                                        type="number" 
                                        step="0.01"
                                        value={selectedPos.feeRate}
                                        onChange={(e) => handleUpdatePosition('feeRate', e.target.value)}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg py-2 pl-8 pr-2 text-sm text-white focus:border-blue-500 focus:outline-none font-mono"
                                    />
                                </div>
                                <div className="text-[10px] text-gray-500 mt-1 font-mono">
                                    预计费用: ${fmtMoney(selectedPos.size * selectedPos.openPrice * (selectedPos.feeRate/100))}
                                </div>
                             </div>

                             <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-3">
                                <div className="text-[10px] text-rose-400 uppercase font-bold mb-1">最大回撤 (Max DD)</div>
                                <div className="text-sm font-mono text-white">{fmtMoney(selectedPos.maxDrawdown)} USD</div>
                                <div className="text-xs font-mono text-rose-400">{selectedPos.maxDrawdownRate.toFixed(2)}%</div>
                             </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default PositionsView;