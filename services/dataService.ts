import { AssetType, ChartPoint, MarketData, TradeStats, Position, LivePosition } from '../types';

// ----- Real-time WebSocket State -----
const WS_URL = 'wss://ws.kraken.com';
let ws: WebSocket | null = null;
let isConnected = false;

interface TickerState {
  price: number;
  open24h: number;
  high24h: number;
  low24h: number;
  lastUpdate: number;
}

// Initial fallback state (approximate real values to prevent 0 on load)
const state: Record<AssetType, TickerState> = {
  [AssetType.GOLD]: { price: 2650.50, open24h: 2645.00, high24h: 2660.00, low24h: 2640.00, lastUpdate: Date.now() },
  [AssetType.YEN]: { price: 153.20, open24h: 152.80, high24h: 153.50, low24h: 152.50, lastUpdate: Date.now() }
};

// Client-side chart history buffer
const chartHistory: Record<AssetType, ChartPoint[]> = {
  [AssetType.GOLD]: [],
  [AssetType.YEN]: []
};

// ----- Positions State (Mocked for Demo but Interactive) -----
let activePositions: Position[] = [
  {
    id: 'ORD-7829-XAU',
    asset: AssetType.GOLD,
    direction: 'Long',
    size: 5.0, // 5 Lots
    leverage: 100,
    margin: 1325.25,
    openPrice: 2648.50,
    openTime: Date.now() - 3600000 * 2, // Opened 2 hours ago
    platform: 'Exness',
    slPrice: 2640.00,
    tpPrice: 2680.00,
    maxDrawdown: -120.50,
    maxDrawdownRate: -9.05,
    feeRate: 0.03
  },
  {
    id: 'ORD-9921-JPY',
    asset: AssetType.YEN,
    direction: 'Short',
    size: 100000, // 1 Standard Lot
    leverage: 50,
    margin: 3064.00,
    openPrice: 153.50,
    openTime: Date.now() - 3600000 * 0.5, // Opened 30 mins ago
    platform: 'ICMarkets',
    slPrice: 154.00,
    tpPrice: 152.00,
    maxDrawdown: -15.00,
    maxDrawdownRate: -0.49,
    feeRate: 0.02
  }
];

// ----- WebSocket Logic -----

export const initRealTimeConnection = () => {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

  console.log('Connecting to Kraken Real-time Feed...');
  ws = new WebSocket(WS_URL);

  ws.onopen = () => {
    isConnected = true;
    console.log('Real-time Data Connected');
    
    const subscribeMsg = {
      event: "subscribe",
      pair: ["XAU/USD", "USD/JPY"],
      subscription: { name: "ticker" }
    };
    ws?.send(JSON.stringify(subscribeMsg));
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      
      // Kraken Ticker Format: [channelID, { ...payload }, channelName, pair]
      if (Array.isArray(data) && data[2] === 'ticker') {
        const payload = data[1]; // Ticker data object
        const pair = data[3];    // Pair name

        let asset: AssetType | null = null;
        if (pair === 'XAU/USD') asset = AssetType.GOLD;
        if (pair === 'USD/JPY') asset = AssetType.YEN;

        if (asset && payload.c) {
          // payload.c = [close_price, lot_volume]
          const currentPrice = parseFloat(payload.c[0]);
          
          // Update state
          state[asset].price = currentPrice;
          state[asset].lastUpdate = Date.now();
          
          if (payload.o) state[asset].open24h = parseFloat(payload.o[1]);
          if (payload.h) state[asset].high24h = parseFloat(payload.h[1]);
          if (payload.l) state[asset].low24h = parseFloat(payload.l[1]);

          // Update Chart Buffer Live
          const now = new Date();
          const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
          
          // Only add point if time changed or buffer empty
          const buffer = chartHistory[asset];
          const lastPoint = buffer[buffer.length - 1];
          
          if (!lastPoint || lastPoint.time !== timeStr) {
             buffer.push({ time: timeStr, price: currentPrice });
             if (buffer.length > 50) buffer.shift(); // Keep last 50 points
          } else {
             // Update latest point
             lastPoint.price = currentPrice;
          }
        }
      }
    } catch (e) {
      // Silent catch for heartbeat messages or format variations
    }
  };

  ws.onclose = () => {
    isConnected = false;
    console.log('Data Feed Disconnected, retrying...');
    setTimeout(initRealTimeConnection, 5000);
  };

  ws.onerror = (err) => {
    console.warn('WS Error', err);
  };
};

export const getConnectionStatus = () => isConnected;

// ----- Data Generation (Consumed by View) -----

export const generateMarketData = (asset: AssetType): MarketData => {
  const s = state[asset];
  
  // Real calculations
  const change = s.price - s.open24h;
  const changePercent = (change / s.open24h) * 100;

  // Synthetic Indicators
  const volatility = asset === AssetType.GOLD ? 0.5 : 0.05;
  const rand = () => (Math.random() - 0.5) * volatility;

  return {
    price: s.price,
    change: change,
    changePercent: changePercent,
    timestamp: s.lastUpdate,
    high: s.high24h,
    low: s.low24h,
    indicators: {
      rsi: 45 + (changePercent * 10) + (Math.random() * 5),
      macd: change * 0.1 + rand(),
      bollingerUpper: s.price * (1 + 0.002) + Math.abs(rand()),
      bollingerLower: s.price * (1 - 0.002) - Math.abs(rand()),
      ema50: s.price - (change * 0.5),
      ema200: s.price - (change * 1.5),
      atr: Math.abs(change) * 0.2 + 1.5,
      stochastic: 50 + (changePercent * 20) + (Math.random() * 10),
    }
  };
};

export const generateChartData = (asset: AssetType, points: number = 40): ChartPoint[] => {
  if (chartHistory[asset].length > 5) {
    return [...chartHistory[asset]];
  }
  const data: ChartPoint[] = [];
  let price = state[asset].price;
  const volatility = asset === AssetType.GOLD ? 1.5 : 0.1;
  const now = new Date();

  for (let i = points; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60000);
    const pointPrice = i === 0 ? price : price + (Math.random() - 0.5) * volatility * 2;
    data.unshift({
      time: time.getHours().toString().padStart(2, '0') + ':' + time.getMinutes().toString().padStart(2, '0'),
      price: parseFloat(pointPrice.toFixed(asset === AssetType.GOLD ? 2 : 3)),
    });
    price = pointPrice;
  }
  chartHistory[asset] = data;
  return data;
};

// ----- Position Management -----

export const getActivePositions = (): LivePosition[] => {
  return activePositions.map(pos => {
    const currentPrice = state[pos.asset].price;
    let pnl = 0;
    
    // Simple PnL Calc: (Current - Open) * Size * Multiplier
    // Note: This is simplified. Real FX/Gold calculation depends on contract size per lot.
    // Gold: 1 Lot = 100oz. Yen: 1 Lot = 100,000 units.
    let multiplier = 1;
    if (pos.asset === AssetType.GOLD) multiplier = 100; 
    if (pos.asset === AssetType.YEN) multiplier = 1000 / currentPrice; // Simplified USD PnL for JPY pair

    if (pos.direction === 'Long') {
      pnl = (currentPrice - pos.openPrice) * pos.size * multiplier;
    } else {
      pnl = (pos.openPrice - currentPrice) * pos.size * multiplier;
    }

    const roi = (pnl / pos.margin) * 100;
    
    // Update Drawdown tracking
    if (pnl < pos.maxDrawdown) {
      pos.maxDrawdown = pnl;
      pos.maxDrawdownRate = roi;
    }

    return {
      ...pos,
      currentPrice,
      pnl,
      roi,
      duration: Date.now() - pos.openTime
    };
  });
};

export const updatePosition = (id: string, updates: Partial<Position>) => {
  activePositions = activePositions.map(p => p.id === id ? { ...p, ...updates } : p);
};

// ----- Quant Stats Simulation -----

export const simulateLiveStats = (currentStats: TradeStats): TradeStats => {
  const r = Math.random();
  if (r > 0.85) { 
    const isWin = Math.random() > 0.45;
    const profitAmount = 40 + Math.random() * 150;
    const lossAmount = 30 + Math.random() * 100;
    const newProfit = isWin ? currentStats.totalProfit + profitAmount : currentStats.totalProfit - lossAmount;
    
    return {
      ...currentStats,
      totalTrades: currentStats.totalTrades + 1,
      totalFees: currentStats.totalFees + (2 + Math.random() * 3),
      winCount: isWin ? currentStats.winCount + 1 : currentStats.winCount,
      lossCount: isWin ? currentStats.lossCount : currentStats.lossCount + 1,
      winRate: isWin ? 
        ((currentStats.winCount + 1) / (currentStats.totalTrades + 1)) * 100 : 
        (currentStats.winCount / (currentStats.totalTrades + 1)) * 100,
      totalProfit: newProfit,
      maxFloatingProfit: 150 + Math.random() * 500, 
      maxFloatingLoss: -50 - Math.random() * 300,
    };
  }
  return currentStats;
};