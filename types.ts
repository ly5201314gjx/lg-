export enum AssetType {
  GOLD = 'XAU/USD',
  YEN = 'USD/JPY'
}

export enum Tab {
  MARKET = 'market',
  STATS = 'stats',
  POSITIONS = 'positions',
  SETTINGS = 'settings'
}

export interface MarketData {
  price: number;
  change: number;
  changePercent: number;
  timestamp: number;
  high: number;
  low: number;
  indicators: {
    rsi: number;
    macd: number;
    bollingerUpper: number;
    bollingerLower: number;
    ema50: number;
    ema200: number;
    atr: number;
    stochastic: number;
  };
}

export interface ChartPoint {
  time: string;
  price: number;
}

export interface TradeStats {
  openPositions: number;
  totalTrades: number;
  totalFees: number;
  winRate: number; // percentage
  maxLoss: number;
  maxProfit: number;
  winCount: number;
  lossCount: number;
  avgWin: number;
  avgLoss: number;
  avgHoldTimeProfit: string;
  avgHoldTimeLoss: string;
  profitFactor: number;
  longCount: number;
  shortCount: number;
  initialDeposit: number;
  totalProfit: number; // realized
  maxDrawdown: number; // currency
  maxFloatingProfit: number;
  maxFloatingLoss: number;
}

export interface ApiConfig {
  platform: 'OKX' | 'Exness' | 'ICMarkets';
  apiKey: string;
  secretKey: string;
  passphrase?: string; // For OKX
  server?: string; // For Exness/IC
  accountId?: string;
  isEnabled: boolean;
}

export interface Position {
  id: string;
  asset: AssetType;
  direction: 'Long' | 'Short';
  size: number; // Lots or Contracts
  leverage: number;
  margin: number;
  openPrice: number;
  openTime: number; // Timestamp
  closeTime?: number;
  platform: 'OKX' | 'Exness' | 'ICMarkets';
  
  // Risk Management
  slPrice: number | null;
  tpPrice: number | null;
  
  // Performance tracking
  maxDrawdown: number;
  maxDrawdownRate: number;
  
  // User settings
  feeRate: number; // Percentage (e.g., 0.05 for 0.05%)
}

// Enriched position with calculated real-time values
export interface LivePosition extends Position {
  currentPrice: number;
  pnl: number;
  roi: number; // percentage
  duration: number; // milliseconds
}