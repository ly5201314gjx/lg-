export const APP_PASSWORD = "030452Gl";

export const MOCK_INITIAL_STATS = {
  openPositions: 3,
  totalTrades: 1248,
  totalFees: 452.30,
  winRate: 64.2,
  maxLoss: -2100.50,
  maxProfit: 5400.00,
  winCount: 801,
  lossCount: 447,
  avgWin: 125.40,
  avgLoss: -85.20,
  avgHoldTimeProfit: "4h 12m",
  avgHoldTimeLoss: "1h 45m",
  profitFactor: 2.14,
  longCount: 750,
  shortCount: 498,
  initialDeposit: 50000,
  totalProfit: 28450.50,
  maxDrawdown: 4500.00,
  maxFloatingProfit: 8200.00,
  maxFloatingLoss: -3100.00,
};

// Initial API Config States
export const INITIAL_API_CONFIGS = {
  OKX: {
    platform: 'OKX',
    apiKey: '',
    secretKey: '',
    passphrase: '',
    isEnabled: false,
  },
  Exness: {
    platform: 'Exness',
    apiKey: '', // Treated as Login/Account ID for display simplicity
    secretKey: '', // Password
    server: 'Exness-Real12',
    isEnabled: false,
  },
  ICMarkets: {
    platform: 'ICMarkets',
    apiKey: '', // Login
    secretKey: '', // Password
    server: 'ICMarketsSC-Live',
    isEnabled: false,
  }
};