
import React, { useState } from 'react';
import { runAIScreener } from '../services/geminiService';
import { ScreenerCriteria, ScreenerResult } from '../types';
import { Filter, Play, Loader2, ArrowUpDown, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ScreenerProps {
  onSelectStock: (symbol: string) => void;
}

export default function Screener({ onSelectStock }: ScreenerProps) {
  const [criteria, setCriteria] = useState<ScreenerCriteria>({
    marketCap: 'Large Cap',
    peRatio: 'Under 25',
    rsiLevel: 'Oversold (<30)',
    sector: 'Any',
    trend: 'Bullish'
  });
  const [results, setResults] = useState<ScreenerResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortKey, setSortKey] = useState<keyof ScreenerResult>('symbol');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleScan = async () => {
    setLoading(true);
    const data = await runAIScreener(criteria);
    setResults(data);
    setLoading(false);
  };

  const handleSort = (key: keyof ScreenerResult) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sortedResults = [...results].sort((a, b) => {
    const valA = a[sortKey];
    const valB = b[sortKey];
    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortDir === 'asc' ? valA - valB : valB - valA;
    }
    return 0;
  });

  return (
    <div className="space-y-6">
      <div className="bg-[#131722] border border-[#363a45] rounded-xl p-6 text-white">
        <div className="flex items-center gap-2 mb-6">
          <Filter className="text-blue-500" size={20} />
          <h3 className="font-bold text-lg">AI Power Screener</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          <div className="space-y-2">
            <label className="text-xs text-gray-500 uppercase font-bold">Market Cap</label>
            <select 
              value={criteria.marketCap}
              onChange={e => setCriteria({...criteria, marketCap: e.target.value})}
              className="w-full bg-[#1e222d] border border-[#363a45] rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
            >
              <option>Small Cap</option>
              <option>Mid Cap</option>
              <option>Large Cap</option>
              <option>Mega Cap</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-gray-500 uppercase font-bold">P/E Ratio</label>
            <select 
              value={criteria.peRatio}
              onChange={e => setCriteria({...criteria, peRatio: e.target.value})}
              className="w-full bg-[#1e222d] border border-[#363a45] rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
            >
              <option>Under 15</option>
              <option>Under 25</option>
              <option>25 - 50</option>
              <option>Over 50</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-gray-500 uppercase font-bold">RSI (14)</label>
            <select 
              value={criteria.rsiLevel}
              onChange={e => setCriteria({...criteria, rsiLevel: e.target.value})}
              className="w-full bg-[#1e222d] border border-[#363a45] rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
            >
              <option>Oversold (&lt;30)</option>
              <option>Neutral (30-70)</option>
              <option>Overbought (&gt;70)</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-gray-500 uppercase font-bold">Sector</label>
            <select 
              value={criteria.sector}
              onChange={e => setCriteria({...criteria, sector: e.target.value})}
              className="w-full bg-[#1e222d] border border-[#363a45] rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
            >
              <option>Any</option>
              <option>Technology</option>
              <option>Banking</option>
              <option>Energy</option>
              <option>Auto</option>
              <option>FMCG</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-gray-500 uppercase font-bold">AI Trend</label>
            <select 
              value={criteria.trend}
              onChange={e => setCriteria({...criteria, trend: e.target.value})}
              className="w-full bg-[#1e222d] border border-[#363a45] rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
            >
              <option>Bullish</option>
              <option>Bearish</option>
              <option>Reversal</option>
            </select>
          </div>
        </div>

        <button 
          onClick={handleScan}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg font-bold transition-all"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} />}
          {loading ? 'Analyzing Market...' : 'Run AI Market Scan'}
        </button>
      </div>

      {results.length > 0 && (
        <div className="bg-[#131722] border border-[#363a45] rounded-xl overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#1e222d] text-xs font-bold text-gray-400 uppercase">
              <tr>
                <th className="p-4 border-b border-[#363a45] cursor-pointer hover:text-white" onClick={() => handleSort('symbol')}>
                  <div className="flex items-center gap-2">Symbol <ArrowUpDown size={12}/></div>
                </th>
                <th className="p-4 border-b border-[#363a45] cursor-pointer hover:text-white" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-2">Name <ArrowUpDown size={12}/></div>
                </th>
                <th className="p-4 border-b border-[#363a45] cursor-pointer hover:text-white text-right" onClick={() => handleSort('price')}>
                  <div className="flex items-center gap-2 justify-end">Price <ArrowUpDown size={12}/></div>
                </th>
                <th className="p-4 border-b border-[#363a45] cursor-pointer hover:text-white text-right" onClick={() => handleSort('peRatio')}>
                  <div className="flex items-center gap-2 justify-end">P/E <ArrowUpDown size={12}/></div>
                </th>
                <th className="p-4 border-b border-[#363a45] cursor-pointer hover:text-white text-right" onClick={() => handleSort('rsi')}>
                  <div className="flex items-center gap-2 justify-end">RSI <ArrowUpDown size={12}/></div>
                </th>
                <th className="p-4 border-b border-[#363a45] text-center">AI Sentiment</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-[#363a45] text-white">
              {sortedResults.map((res) => (
                <tr 
                  key={res.symbol} 
                  className="hover:bg-[#1e222d] transition-colors cursor-pointer group"
                  onClick={() => onSelectStock(res.symbol)}
                >
                  <td className="p-4 font-bold text-blue-400 group-hover:text-blue-300">{res.symbol}</td>
                  <td className="p-4 text-gray-300">{res.name}</td>
                  <td className="p-4 text-right font-mono">₹{res.price.toLocaleString()}</td>
                  <td className="p-4 text-right text-gray-400">{res.peRatio?.toFixed(2) || 'N/A'}</td>
                  <td className="p-4 text-right text-gray-400 font-mono">{res.rsi?.toFixed(1) || 'N/A'}</td>
                  <td className="p-4">
                    <div className="flex justify-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                        res.sentiment === 'BULLISH' ? 'bg-[#26a69a]/20 text-[#26a69a]' : 
                        res.sentiment === 'BEARISH' ? 'bg-[#ef5350]/20 text-[#ef5350]' : 'bg-gray-500/20 text-gray-400'
                      }`}>
                        {res.sentiment === 'BULLISH' && <TrendingUp size={12}/>}
                        {res.sentiment === 'BEARISH' && <TrendingDown size={12}/>}
                        {res.sentiment === 'NEUTRAL' && <Minus size={12}/>}
                        {res.sentiment}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {results.length === 0 && !loading && (
        <div className="bg-[#131722] border border-[#363a45] rounded-xl p-20 text-center text-gray-500">
          Set your criteria and click scan to discover market opportunities.
        </div>
      )}
    </div>
  );
}
