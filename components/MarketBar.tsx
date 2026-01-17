
import React, { useEffect, useState } from 'react';
import { MarketIndex } from '../types';
import { fetchMajorIndices } from '../services/marketData';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function MarketBar() {
  const [indices, setIndices] = useState<MarketIndex[]>([]);

  useEffect(() => {
    const loadIndices = async () => {
      const data = await fetchMajorIndices();
      setIndices(data);
    };
    loadIndices();
    const interval = setInterval(loadIndices, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#131722] border-b border-[#363a45] py-2 overflow-x-auto custom-scrollbar">
      <div className="flex px-6 gap-8 min-w-max">
        {indices.map((idx) => (
          <div key={idx.name} className="flex items-center gap-3">
            <span className="text-[11px] font-bold text-gray-400 tracking-wider">{idx.name}</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono font-bold text-white">{idx.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              <span className={`text-[10px] font-bold flex items-center ${idx.change >= 0 ? 'text-[#26a69a]' : 'text-[#ef5350]'}`}>
                {idx.change >= 0 ? <TrendingUp size={10} className="mr-0.5" /> : <TrendingDown size={10} className="mr-0.5" />}
                {idx.change >= 0 ? '+' : ''}{idx.change.toFixed(2)} ({idx.changePercent.toFixed(2)}%)
              </span>
            </div>
            <div className="h-4 w-px bg-[#363a45] ml-4"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
