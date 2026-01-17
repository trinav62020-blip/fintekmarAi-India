
import { Candlestick, StockData, MarketType, MarketIndex } from '../types';

export const generateMockCandlesticks = (basePrice: number, count: number = 50): Candlestick[] => {
  const data: Candlestick[] = [];
  let lastClose = basePrice;
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const time = new Date(now.getTime() - (count - i) * 15 * 60000).toISOString();
    const open = lastClose + (Math.random() - 0.5) * 5;
    const high = open + Math.random() * 5;
    const low = open - Math.random() * 5;
    const close = low + Math.random() * (high - low);
    const volume = Math.floor(Math.random() * 1000000);
    
    data.push({ time, open, high, low, close, volume });
    lastClose = close;
  }
  return data;
};

export const fetchStockHistory = async (symbol: string, count: number = 60): Promise<Candlestick[]> => {
  // Simulating history fetch with varying base prices for different symbols
  const seed = symbol.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const basePrice = 500 + (seed % 2000);
  return generateMockCandlesticks(basePrice, count);
};

export const fetchRealtimeStock = async (symbol: string): Promise<StockData> => {
  // Simulating real-time fetch
  const seed = symbol.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const basePrice = 500 + (seed % 2000) + Math.random() * 50;
  const change = (Math.random() - 0.45) * 50;
  return {
    symbol,
    name: symbol + " Industries",
    price: basePrice,
    change,
    changePercent: (change / basePrice) * 100,
    open: basePrice - 5,
    high: basePrice + 15,
    low: basePrice - 10,
    close: basePrice - 2,
    volume: 5000000,
    marketType: 'EQUITY'
  };
};

export const fetchMajorIndices = async (): Promise<MarketIndex[]> => {
  // Simulated real-time index data
  return [
    { name: 'NIFTY 50', price: 23532.70, change: 165.40, changePercent: 0.71 },
    { name: 'SENSEX', price: 77337.59, change: 539.03, changePercent: 0.70 },
    { name: 'NIFTY BANK', price: 51398.05, change: 412.15, changePercent: 0.81 },
    { name: 'NIFTY IT', price: 34892.40, change: -112.20, changePercent: -0.32 },
    { name: 'GIFT NIFTY', price: 23612.50, change: 184.00, changePercent: 0.78 },
    { name: 'INDIA VIX', price: 12.82, change: -0.45, changePercent: -3.39 }
  ];
};
