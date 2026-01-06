import React, { useState, useEffect } from 'react';
import { AssetType, MarketData, ChartPoint } from '../types';
import { generateMarketData, generateChartData, getConnectionStatus } from '../services/dataService';
import { RefreshCw, Wifi, TrendingUp, TrendingDown, Radio } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const MarketView: React.FC = () => {
  const [activeAsset, setActiveAsset] = useState<AssetType>(AssetType.GOLD);
  const [data, setData] = useState<MarketData | null>(null);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [latency, setLatency] = useState(24);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const fetchData = () => {
    // Check connection
    setIsConnected(getConnectionStatus());

    const newData = generateMarketData(activeAsset);
    setData(newData);
    
    // Simulate latency jitter for realism
    setLatency(Math.floor(Math.random() * 20) + 15); 
    
    // Refresh chart data from buffer
    const latestChart = generateChartData(activeAsset);
    setChartData(latestChart);
  };

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchData();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Initial load
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAsset]);

  // High frequency polling from the local real-time buffer
  useEffect(() => {
    const interval = setInterval(fetchData, 1000); // 1s refresh rate from buffer
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAsset]);

  if (!data) return <div className="p-10 text-center text-gray-500 flex flex-col items-center justify-center h-64"><RefreshCw className="animate-spin mb-2" />正在连接全球交易所数据流...</div>;

  const isUp = data.change >= 0;
  const colorClass = isUp ? 'text-emerald-400' : 'text-rose-400';
  const chartColor = isUp ? '#34d399' : '#fb7185';
  const AssetIcon = isUp ? TrendingUp : TrendingDown;

  return (
    <div className="flex flex-col h-full space-y-5 pb-20">
      {/* Header Controls */}
      <div className="flex justify-between items-center bg-gray-850 p-3 rounded-xl shadow-lg border border-gray-800/60">
        <div className="flex space-x-1 bg-gray-900/50 p-1 rounded-lg">
          <button 
            onClick={() => setActiveAsset(AssetType.GOLD)}
            className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeAsset === AssetType.GOLD ? 'bg-gold-500 text-gray-950 shadow-md' : 'text-gray-400 hover:text-gray-200'}`}
          >
            黄金 (XAU)
          </button>
          <button 
            onClick={() => setActiveAsset(AssetType.YEN)}
            className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeAsset === AssetType.YEN ? 'bg-yen-500 text-white shadow-md' : 'text-gray-400 hover:text-gray-200'}`}
          >
            日元 (JPY)
          </button>
        </div>
        <div className="flex items-center space-x-3">
           <div className={`flex items-center space-x-1 text-xs font-mono px-2 py-1 rounded border ${isConnected ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'}`}>
             <Radio size={12} className={isConnected ? "animate-pulse" : ""} />
             <span>{isConnected ? 'LIVE' : 'CONN'}</span>
           </div>
           <div className="flex items-center space-x-1 text-xs font-mono text-gray-400 bg-gray-800 px-2 py-1 rounded border border-gray-700">
             <Wifi size={12} />
             <span>{latency}ms</span>
           </div>
           <button onClick={handleManualRefresh} className={`p-2 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 transition-all active:scale-95 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`}>
             <RefreshCw size={16} />
           </button>
        </div>
      </div>

      {/* Main Price Card */}
      <div className="bg-gray-850 rounded-2xl p-6 border border-gray-800 shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 transition-opacity group-hover:opacity-10 pointer-events-none">
          <h1 className="text-7xl font-black tracking-tighter">{activeAsset === AssetType.GOLD ? 'GOLD' : 'JPY'}</h1>
        </div>
        
        <div className="relative z-10 flex flex-col">
          <div className="flex items-center justify-between mb-2">
             <p className="text-gray-400 text-xs font-bold tracking-widest uppercase flex items-center">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse mr-2"></span>
                实时市场价格 (Real-time)
             </p>
             <AssetIcon size={20} className={colorClass} />
          </div>
          
          <div className="flex items-baseline space-x-3">
            <span className={`text-5xl font-mono font-bold tracking-tight ${colorClass}`}>
              {data.price.toFixed(activeAsset === AssetType.GOLD ? 2 : 3)}
            </span>
          </div>
          <div className={`mt-2 flex items-center space-x-2 text-sm font-mono font-medium ${colorClass}`}>
            <span className="px-2 py-0.5 rounded bg-gray-900/50">
              {isUp ? '+' : ''}{data.change.toFixed(2)}
            </span>
            <span className="px-2 py-0.5 rounded bg-gray-900/50">
              {isUp ? '+' : ''}{data.changePercent.toFixed(2)}%
            </span>
            <span className="text-gray-500 text-xs ml-2">24h Change</span>
          </div>
        </div>

        {/* Chart Area */}
        <div className="h-40 mt-6 w-full -ml-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip 
                contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#f3f4f6', borderRadius: '8px', fontSize: '12px' }}
                itemStyle={{ color: '#fff' }}
                formatter={(val: number) => [val.toFixed(3), '价格']}
                labelStyle={{ color: '#9ca3af', marginBottom: '2px' }}
                cursor={{ stroke: '#6b7280', strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} opacity={0.3} />
              <XAxis dataKey="time" hide />
              <YAxis domain={['auto', 'auto']} hide />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke={chartColor} 
                fillOpacity={1} 
                fill="url(#colorPrice)" 
                strokeWidth={2}
                animationDuration={500}
                isAnimationActive={false} 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Indicators Grid */}
      <div>
        <h3 className="text-gray-400 text-xs font-bold mb-3 px-1 flex items-center">
            <span className="w-1 h-3 bg-blue-500 rounded-full mr-2"></span>
            关键技术指标 (Technical Indicators)
        </h3>
        <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-850 p-3 rounded-xl border border-gray-800 flex justify-between items-center">
            <div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">相对强弱指标</div>
                <div className="text-xs text-gray-400">RSI (14)</div>
            </div>
            <div className={`text-lg font-mono font-bold ${data.indicators.rsi > 70 || data.indicators.rsi < 30 ? 'text-yellow-400' : 'text-white'}`}>
                {data.indicators.rsi.toFixed(1)}
            </div>
            </div>

            <div className="bg-gray-850 p-3 rounded-xl border border-gray-800 flex justify-between items-center">
            <div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">平滑异同移动平均</div>
                <div className="text-xs text-gray-400">MACD</div>
            </div>
            <div className={`text-lg font-mono font-bold ${data.indicators.macd > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {data.indicators.macd.toFixed(3)}
            </div>
            </div>

            <div className="bg-gray-850 p-3 rounded-xl border border-gray-800 flex justify-between items-center">
            <div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">布林带上轨</div>
                <div className="text-xs text-gray-400">Bollinger UP</div>
            </div>
            <div className="text-lg font-mono font-bold text-blue-400">
                {data.indicators.bollingerUpper.toFixed(1)}
            </div>
            </div>

            <div className="bg-gray-850 p-3 rounded-xl border border-gray-800 flex justify-between items-center">
            <div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">随机指标</div>
                <div className="text-xs text-gray-400">Stochastic</div>
            </div>
            <div className="text-lg font-mono font-bold text-purple-400">
                {data.indicators.stochastic.toFixed(1)}
            </div>
            </div>

            <div className="bg-gray-850 p-3 rounded-xl border border-gray-800 flex justify-between items-center">
            <div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">50日均线</div>
                <div className="text-xs text-gray-400">EMA (50)</div>
            </div>
            <div className="text-lg font-mono font-bold text-gray-200">
                {data.indicators.ema50.toFixed(1)}
            </div>
            </div>

            <div className="bg-gray-850 p-3 rounded-xl border border-gray-800 flex justify-between items-center">
            <div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">真实波幅</div>
                <div className="text-xs text-gray-400">ATR (14)</div>
            </div>
            <div className="text-lg font-mono font-bold text-orange-400">
                {data.indicators.atr.toFixed(2)}
            </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MarketView;