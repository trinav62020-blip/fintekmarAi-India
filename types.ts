
export type MarketType = 'EQUITY' | 'FUTURES' | 'OPTIONS' | 'COMMODITY' | 'CURRENCY' | 'IPO' | 'SCREENER' | 'COMPARISON' | 'NEWS';

export interface MarketIndex {
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface Drawing {
  id: string;
  type: 'horizontal' | 'trend';
  price?: number; // For horizontal lines
  points?: { time: number; value: number }[]; // For trend lines (time is unix timestamp)
  color: string;
  lineWidth: number;
}

export interface ChartLayout {
  id: string;
  name: string;
  timeFrame: string;
  indicators: string[];
  drawings: Drawing[];
  lastUsed: number;
}

export interface ChartSettings {
  timeFrame: string;
  indicators: string[];
}

export interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  marketType: MarketType;
}

export interface Candlestick {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ComparisonSeries {
  symbol: string;
  data: Candlestick[];
  color: string;
}

export interface AnalysisResult {
  signal: 'BULL' | 'BEAR' | 'NEUTRAL';
  confidence: number;
  support: number[];
  resistance: number[];
  targetShort: number;
  targetMid: number;
  targetLong: number;
  entry: number;
  exit: number;
  indicators: Record<string, string | number>;
  reasoning: string;
}

export interface IPODetails {
  name: string;
  priceBand: string;
  openDate: string;
  closeDate: string;
  listingDate: string;
  lotSize: number;
  status: 'OPEN' | 'UPCOMING' | 'CLOSED';
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  category: string;
  summary: string;
  url: string;
}

export interface ScreenerCriteria {
  marketCap: string;
  peRatio: string;
  rsiLevel: string;
  sector: string;
  trend: string;
}

export interface ScreenerResult {
  symbol: string;
  name: string;
  price: number;
  peRatio: number;
  rsi: number;
  marketCap: string;
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}
