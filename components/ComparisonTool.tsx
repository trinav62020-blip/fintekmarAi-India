
import React, { useState, useEffect } from 'react';
import { fetchStockHistory } from '../services/marketData';
import { ComparisonSeries } from '../types';
import { MAJOR_STOCKS } from '../constants';
import ComparisonChart from './ComparisonChart';
import { Plus, X, Search, Activity, Loader2 } from 'lucide-react';

const COLORS = ['#2962FF', '#26a69a', '#ef5350', '#FFAB00', '#D500F9', '#00E5FF'];

export default function ComparisonTool() {
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>(['RELIANCE', 'TCS']);
  const [comparisonData, setComparisonData] = useState<ComparisonSeries[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadComparisonData();
  }, [selectedSymbols]);

  const loadComparisonData = async () => {
    setLoading(true);
    const data = await Promise.all(
      selectedSymbols.map(async (symbol, index) => {
        const history = await fetchStockHistory(symbol, 80);
        return {
          symbol,
          data: history,
          color: COLORS[index % COLORS.length]
        };
      })
    );
    setComparisonData(data);
    setLoading(false);
  };

  const addSymbol = (symbol: string) => {
    if (selectedSymbols.length >= 6) return;
    if (selectedSymbols.includes(symbol)) return;
    setSelectedSymbols([...selectedSymbols, symbol]);
    setSearchQuery('');
  };

  const removeSymbol = (symbol: string) => {
    if (selectedSymbols.length <= 1) return;
    setSelectedSymbols(selectedSymbols.filter(s => s !== symbol));
  };

  const filteredStocks = MAJOR_STOCKS.filter(s => 
    s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  ).filter(s => !selectedSymbols.includes(s.symbol)).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="bg-[#131722] border border-[#363a45] rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Activity className="text-blue-500" size={20} /> Compare Assets
            </h3>
            <div className="flex flex-wrap gap-2">
              {selectedSymbols.map((symbol, i) => (
                <div 
                  key={symbol} 
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#363a45] bg-[#1e222d] group transition-all"
                  style={{ borderLeftColor: COLORS[i % COLORS.length], borderLeftWidth: '4px' }}
                >
                  <span className="text-sm font-bold text-white">{symbol}</span>
                  <button 
                    onClick={() => removeSymbol(symbol)}
                    className="text-gray-500 hover:text-white transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              {selectedSymbols.length < 6 && (
                <div className="relative">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#363a45] bg-[#131722] focus-within:border-blue-500 transition-all">
                    <Search size={14} className="text-gray-500" />
                    <input 
                      type="text" 
                      placeholder="Add Stock..." 
                      className="bg-transparent border-none outline-none text-sm text-white w-24 focus:w-40 transition-all"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  {searchQuery && (
                    <div className="absolute top-full mt-2 w-64 bg-[#1e222d] border border-[#363a45] rounded-lg shadow-2xl z-50 overflow-hidden">
                      {filteredStocks.length > 0 ? filteredStocks.map(stock => (
                        <button 
                          key={stock.symbol}
                          onClick={() => addSymbol(stock.symbol)}
                          className="w-full text-left p-3 hover:bg-blue-600/10 flex items-center justify-between border-b border-[#363a45] last:border-0 group"
                        >
                          <div>
                            <p className="font-bold text-sm text-white">{stock.symbol}</p>
                            <p className="text-[10px] text-gray-500">{stock.name}</p>
                          </div>
                          <Plus size={14} className="text-blue-500 opacity-0 group-hover:opacity-100" />
                        </button>
                      )) : (
                        <div className="p-4 text-xs text-gray-500 text-center">No matching stocks found</div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-xs text-gray-500 mb-1">Max 6 Stocks</div>
            {loading && <Loader2 className="animate-spin text-blue-500 ml-auto" size={24} />}
          </div>
        </div>
      </div>

      <ComparisonChart series={comparisonData} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {comparisonData.map((s, i) => {
          const firstPrice = s.data[0].open;
          const lastPrice = s.data[s.data.length - 1].close;
          const totalChange = ((lastPrice - firstPrice) / firstPrice) * 100;
          return (
            <div key={s.symbol} className="bg-[#131722] border border-[#363a45] rounded-xl p-5 hover:border-blue-500/30 transition-all">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }}></div>
                  <span className="font-bold text-white">{s.symbol}</span>
                </div>
                <span className={`text-sm font-bold ${totalChange >= 0 ? 'text-[#26a69a]' : 'text-[#ef5350]'}`}>
                  {totalChange >= 0 ? '+' : ''}{totalChange.toFixed(2)}%
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Period Start</span>
                  <span className="text-gray-300 font-mono">₹{firstPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Period End</span>
                  <span className="text-gray-300 font-mono">₹{lastPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Volatility</span>
                  <span className="text-gray-300">Moderate</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
