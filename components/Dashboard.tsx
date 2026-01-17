import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Search, Bell, Settings, LayoutDashboard, LineChart, 
  Layers, Newspaper, Briefcase, Eye, TrendingUp, 
  LogOut, Menu, PlusCircle, Star, Filter, Activity, Calendar,
  ChevronRight, Sparkles
} from 'lucide-react';
import { MAJOR_STOCKS, COMMODITIES, CURRENCIES, INDICATORS } from '../constants';
import { StockData, MarketType, Candlestick, AnalysisResult } from '../types';
import { generateMockCandlesticks, fetchRealtimeStock } from '../services/marketData';
import { getAIAnalysis } from '../services/geminiService';
import StockChart from './StockChart';
import AnalysisPanel from './AnalysisPanel';
import NewsFeed from './NewsFeed';
import Screener from './Screener';
import MarketBar from './MarketBar';
import ComparisonTool from './ComparisonTool';
import IPODashboard from './IPODashboard';

const SidebarItem = React.memo(({ icon, label, active, onClick, isOpen }: any) => {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 p-3.5 rounded-xl transition-all group btn-interact ${
        active 
          ? 'nav-item-active text-blue-400 font-bold' 
          : 'text-gray-500 hover:text-white hover:bg-[#1e222d]/50'
      }`}
    >
      <div className={`${active ? 'text-blue-400' : 'group-hover:text-white transition-colors'}`}>
        {icon}
      </div>
      {isOpen && (
        <span className="text-sm tracking-tight flex-1 text-left">
          {label}
        </span>
      )}
      {active && isOpen && <ChevronRight size={14} className="opacity-50" />}
    </button>
  );
});

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [selectedStock, setSelectedStock] = useState<string>('RELIANCE');
  const [marketType, setMarketType] = useState<MarketType | 'WATCHLIST'>('EQUITY');
  const [chartData, setChartData] = useState<Candlestick[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fintekmarAi_watchlist');
      return saved ? JSON.parse(saved) : ['RELIANCE', 'TCS', 'GOLD'];
    } catch { return ['RELIANCE', 'TCS']; }
  });

  useEffect(() => {
    localStorage.setItem('fintekmarAi_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  const loadStockData = useCallback(async (symbol: string) => {
    setLoadingAnalysis(true);
    try {
      const stock = await fetchRealtimeStock(symbol);
      const mockHistory = generateMockCandlesticks(stock.price, 60);
      setChartData(mockHistory);
      
      const result = await getAIAnalysis(symbol, stock.price, mockHistory);
      setAnalysis(result);
    } finally {
      setLoadingAnalysis(false);
    }
  }, []);

  useEffect(() => {
    const isNavigationOnly = ['IPO', 'SCREENER', 'COMPARISON', 'NEWS'].includes(marketType);
    if (!isNavigationOnly) {
      loadStockData(selectedStock);
    }
  }, [selectedStock, marketType, loadStockData]);

  const toggleWatchlist = useCallback((e: React.MouseEvent, symbol: string) => {
    e.stopPropagation();
    setWatchlist(prev => 
      prev.includes(symbol) ? prev.filter(s => s !== symbol) : [...prev, symbol]
    );
  }, []);

  const filteredList = useMemo(() => {
    switch (marketType) {
      case 'EQUITY': return MAJOR_STOCKS;
      case 'COMMODITY': return COMMODITIES;
      case 'CURRENCY': return CURRENCIES;
      case 'WATCHLIST': 
        return [...MAJOR_STOCKS, ...COMMODITIES, ...CURRENCIES].filter(item => watchlist.includes(item.symbol));
      default: return MAJOR_STOCKS;
    }
  }, [marketType, watchlist]);

  return (
    <div className="flex h-screen bg-[#0b0e11] overflow-hidden">
      {/* Refined Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#131722] border-r border-[#1e222d] transition-all duration-300 ease-in-out flex flex-col z-50`}>
        <div className="p-6 flex items-center gap-3 mb-4">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-600/20 animate-pulse">
            <TrendingUp size={22} className="text-white" />
          </div>
          {sidebarOpen && (
            <div className="flex flex-col">
              <span className="font-black text-lg tracking-tighter text-white uppercase leading-none">fintekmarAi</span>
              <span className="text-[10px] text-blue-500 font-bold tracking-widest uppercase">Terminal v2.6</span>
            </div>
          )}
        </div>

        <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
          <SidebarItem icon={<LayoutDashboard size={18}/>} label="Dashboard" active={marketType === 'EQUITY'} onClick={() => setMarketType('EQUITY')} isOpen={sidebarOpen} />
          <SidebarItem icon={<Activity size={18}/>} label="Market Heat" active={marketType === 'COMPARISON'} onClick={() => setMarketType('COMPARISON')} isOpen={sidebarOpen} />
          <SidebarItem icon={<Filter size={18}/>} label="Smart Screener" active={marketType === 'SCREENER'} onClick={() => setMarketType('SCREENER')} isOpen={sidebarOpen} />
          <SidebarItem icon={<Calendar size={18}/>} label="IPO Central" active={marketType === 'IPO'} onClick={() => setMarketType('IPO')} isOpen={sidebarOpen} />
          <SidebarItem icon={<Layers size={18}/>} label="Commodities" active={marketType === 'COMMODITY'} onClick={() => setMarketType('COMMODITY')} isOpen={sidebarOpen} />
          <SidebarItem icon={<LineChart size={18}/>} label="Forex" active={marketType === 'CURRENCY'} onClick={() => setMarketType('CURRENCY')} isOpen={sidebarOpen} />
          
          <div className="py-2">
            <div className={`h-px bg-[#1e222d] mx-4 mb-2 ${!sidebarOpen && 'mx-2'}`} />
            {sidebarOpen && <p className="px-5 text-[10px] font-bold text-gray-600 uppercase mb-2 tracking-widest">Intelligence</p>}
          </div>

          <SidebarItem icon={<Newspaper size={18}/>} label="Market Pulse" active={marketType === 'NEWS'} onClick={() => setMarketType('NEWS')} isOpen={sidebarOpen} />
          <SidebarItem 
            icon={<Eye size={18}/>} 
            label="Watchlist" 
            active={marketType === 'WATCHLIST'} 
            onClick={() => setMarketType('WATCHLIST')} 
            isOpen={sidebarOpen} 
          />
        </nav>

        <div className="p-3 border-t border-[#1e222d] bg-[#0b0e11]/50">
          <SidebarItem icon={<Settings size={18}/>} label="Account" active={false} onClick={() => {}} isOpen={sidebarOpen} />
          <SidebarItem icon={<LogOut size={18}/>} label="Sign Out" active={false} onClick={onLogout} isOpen={sidebarOpen} />
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0b0e11]">
        <header className="h-16 border-b border-[#1e222d] flex items-center justify-between px-8 bg-[#131722]/40 backdrop-blur-md z-40">
          <div className="flex items-center gap-6 flex-1 max-w-2xl">
             <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-[#1e222d] rounded-xl text-gray-400 hover:text-white transition-all btn-interact">
                <Menu size={20} />
             </button>
             <div className="relative flex-1 group">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-500 transition-colors" size={16} />
               <input 
                 type="text" 
                 placeholder="Search assets, symbols, news..." 
                 className="w-full bg-[#1e222d]/60 border border-[#2a2e39] rounded-xl py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:border-blue-500/50 focus:bg-[#1e222d] transition-all text-white placeholder-gray-600"
               />
             </div>
          </div>

          <div className="flex items-center gap-5">
             <div className="hidden xl:flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-lg">
                <Sparkles size={14} className="text-blue-400" />
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-tight">AI Status: Ready</span>
             </div>
             <button className="p-2.5 hover:bg-[#1e222d] rounded-xl relative text-gray-400 hover:text-white transition-all btn-interact">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#131722]"></span>
             </button>
             <div className="flex items-center gap-3 pl-2 border-l border-[#1e222d]">
                <div className="hidden lg:block text-right">
                   <p className="text-[11px] font-bold text-white leading-none">Admin Terminal</p>
                   <p className="text-[9px] text-gray-500 font-medium">Pro Subscription</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center font-black text-xs shadow-lg shadow-blue-500/20">
                  JS
                </div>
             </div>
          </div>
        </header>

        <MarketBar />

        <div className="flex-1 overflow-auto p-8 custom-scrollbar relative">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[120px] -z-10 rounded-full"></div>
          
          <div className="max-w-[1600px] mx-auto">
            {marketType === 'NEWS' && <NewsFeed />}
            {marketType === 'IPO' && <IPODashboard />}
            {marketType === 'SCREENER' && <Screener onSelectStock={(s) => { setSelectedStock(s); setMarketType('EQUITY'); }} />}
            {marketType === 'COMPARISON' && <ComparisonTool />}
            
            {!['IPO', 'SCREENER', 'COMPARISON', 'NEWS'].includes(marketType) && (
              <div className="grid grid-cols-12 gap-8">
                {/* Watchlist / Market Column */}
                <div className="col-span-12 lg:col-span-3">
                  <div className="glass-panel rounded-2xl p-5 h-full min-h-[700px]">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-extrabold text-[11px] text-gray-500 uppercase tracking-[0.2em]">
                        {marketType === 'WATCHLIST' ? 'Favorites' : 'Market Overview'}
                      </h3>
                      <button className="p-1.5 hover:bg-blue-600/20 rounded-lg text-blue-500 transition-colors btn-interact">
                        <PlusCircle size={18} />
                      </button>
                    </div>

                    <div className="space-y-1.5 custom-scrollbar pr-1">
                      {filteredList.map(stock => (
                        <div key={stock.symbol} className="relative group">
                          <button 
                            onClick={() => setSelectedStock(stock.symbol)}
                            className={`w-full flex items-center justify-between p-3.5 rounded-xl transition-all border ${
                              selectedStock === stock.symbol 
                                ? 'bg-blue-600/10 border-blue-600/40' 
                                : 'border-transparent hover:bg-[#1e222d]/60 hover:border-[#2a2e39]'
                            }`}
                          >
                            <div className="text-left flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                                selectedStock === stock.symbol ? 'bg-blue-600 text-white' : 'bg-[#2a2e39] text-gray-400'
                              }`}>
                                {stock.symbol.substring(0, 2)}
                              </div>
                              <div>
                                <p className="font-bold text-sm text-white">{stock.symbol}</p>
                                <p className="text-[10px] text-gray-500 font-medium truncate w-24 uppercase">{stock.name}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-mono font-bold text-gray-200">₹2,450.00</p>
                              <p className="text-[10px] text-[#26a69a] font-black">+1.45%</p>
                            </div>
                          </button>
                          <button 
                            onClick={(e) => toggleWatchlist(e, stock.symbol)}
                            className={`absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all ${
                              watchlist.includes(stock.symbol) 
                                ? 'text-yellow-500 scale-110 opacity-100' 
                                : 'text-gray-600 opacity-0 group-hover:opacity-100 hover:text-yellow-500'
                            }`}
                          >
                            <Star size={14} fill={watchlist.includes(stock.symbol) ? "currentColor" : "none"} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Main Content Column */}
                <div className="col-span-12 lg:col-span-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <StockChart data={chartData} symbol={selectedStock} />
                  
                  <div className="glass-panel rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest">Global Indicator Matrix</h3>
                      <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-1 rounded font-bold">100+ Indicators Live</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {INDICATORS.map(ind => (
                          <span key={ind} className="px-3 py-1.5 text-[10px] font-bold bg-[#1e222d]/60 border border-[#2a2e39] rounded-lg text-gray-400 hover:border-blue-500 hover:text-white transition-all cursor-pointer select-none">
                            {ind}
                          </span>
                        ))}
                        <button className="px-3 py-1.5 text-[10px] font-black text-blue-500 hover:text-blue-400 transition-colors underline underline-offset-4">+ 83 Intelligence Overlays</button>
                    </div>
                  </div>
                </div>

                {/* Analysis Column */}
                <div className="col-span-12 lg:col-span-3 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                  <AnalysisPanel analysis={analysis} loading={loadingAnalysis} />
                  
                  <div className="bg-gradient-to-br from-blue-600/10 to-transparent border border-blue-500/20 rounded-2xl p-6 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-2xl rounded-full -mr-10 -mt-10 group-hover:bg-blue-500/20 transition-all"></div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-blue-600 p-1.5 rounded-lg">
                        <Sparkles size={16} className="text-white" />
                      </div>
                      <h4 className="font-extrabold text-sm text-white uppercase tracking-tighter">AI Behavioral Scan</h4>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed font-medium">
                      Institutional accumulation detected in <span className="text-blue-400 font-bold">{selectedStock}</span>. RSI divergence suggests potential breakout in the next 14-24 trading bars.
                    </p>
                    <button className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-600/10 btn-interact text-white">
                      Establish Guardrails
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <footer className="h-10 bg-[#131722]/80 backdrop-blur-md border-t border-[#1e222d] px-8 flex items-center justify-between text-[10px] text-gray-500 font-medium">
          <div className="flex gap-8">
            <span className="opacity-60 uppercase tracking-widest">© 2026 fintekmarAi INDIA</span>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-emerald-500 font-bold uppercase tracking-tighter">Real-time Stream: ACTIVE</span>
            </div>
          </div>
          <div className="flex gap-6 uppercase tracking-tighter">
            <span className="flex gap-2">MCX GOLD <span className="text-white font-bold">71,450.00</span> <span className="text-red-400">-0.2%</span></span>
            <span className="flex gap-2">USD/INR <span className="text-white font-bold">83.45</span> <span className="text-emerald-400">+0.05%</span></span>
            <span className="flex gap-2">NIFTY VIX <span className="text-white font-bold">12.82</span> <span className="text-emerald-400">+1.2%</span></span>
          </div>
        </footer>
      </main>
    </div>
  );
}