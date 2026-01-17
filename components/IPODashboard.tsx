
import React, { useEffect, useState } from 'react';
import { fetchIPOs } from '../services/geminiService';
import { IPODetails } from '../types';
import { Calendar, Tag, Info, AlertCircle, CheckCircle2, Loader2, RefreshCw, Landmark } from 'lucide-react';

export default function IPODashboard() {
  const [ipos, setIpos] = useState<IPODetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'UPCOMING' | 'CLOSED'>('ALL');

  const loadIPOs = async () => {
    setLoading(true);
    const data = await fetchIPOs();
    setIpos(data);
    setLoading(false);
  };

  useEffect(() => {
    loadIPOs();
  }, []);

  const filteredIpos = ipos.filter(ipo => filter === 'ALL' || ipo.status === filter);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#131722] p-6 rounded-2xl border border-[#363a45]">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Landmark className="text-blue-500" /> IPO Central
          </h2>
          <p className="text-sm text-gray-400 mt-1">Track mainboard and SME IPOs in the Indian market.</p>
        </div>

        <div className="flex items-center gap-2 bg-[#1e222d] p-1 rounded-xl border border-[#363a45]">
          {(['ALL', 'OPEN', 'UPCOMING', 'CLOSED'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filter === f ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
            >
              {f}
            </button>
          ))}
          <button 
            onClick={loadIPOs}
            className="ml-2 p-2 text-gray-400 hover:text-white transition-colors"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-[#131722] border border-[#363a45] rounded-2xl p-6 space-y-4 animate-pulse">
              <div className="h-6 bg-[#1e222d] rounded w-3/4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-[#1e222d] rounded w-full"></div>
                <div className="h-4 bg-[#1e222d] rounded w-5/6"></div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredIpos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIpos.map((ipo, idx) => (
            <div key={idx} className="bg-[#131722] border border-[#363a45] rounded-2xl overflow-hidden hover:border-blue-500/50 transition-all group flex flex-col">
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                    ipo.status === 'OPEN' ? 'bg-[#26a69a]/20 text-[#26a69a]' : 
                    ipo.status === 'UPCOMING' ? 'bg-blue-500/20 text-blue-500' : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {ipo.status}
                  </div>
                  <Tag size={16} className="text-gray-600" />
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{ipo.name}</h3>
                
                <div className="space-y-4 mt-6">
                  <div className="flex justify-between items-end border-b border-[#1e222d] pb-2">
                    <span className="text-xs text-gray-500">Price Band</span>
                    <span className="text-sm font-bold text-white font-mono">₹{ipo.priceBand}</span>
                  </div>
                  <div className="flex justify-between items-end border-b border-[#1e222d] pb-2">
                    <span className="text-xs text-gray-500">Lot Size</span>
                    <span className="text-sm font-bold text-white">{ipo.lotSize} Shares</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="block text-[10px] text-gray-500 uppercase mb-1">Open Date</span>
                      <div className="flex items-center gap-1.5 text-xs text-gray-300">
                        <Calendar size={12} className="text-blue-500" /> {ipo.openDate}
                      </div>
                    </div>
                    <div>
                      <span className="block text-[10px] text-gray-500 uppercase mb-1">Close Date</span>
                      <div className="flex items-center gap-1.5 text-xs text-gray-300">
                        <Calendar size={12} className="text-red-500" /> {ipo.closeDate}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-[#1e222d] px-6 py-4 flex justify-between items-center">
                 <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                    <Info size={12} /> LISTING: {ipo.listingDate || 'TBA'}
                 </div>
                 <button className="text-[11px] font-bold text-blue-500 hover:text-blue-400">
                   View Details
                 </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#131722] border border-dashed border-[#363a45] rounded-2xl p-20 text-center">
          <AlertCircle size={48} className="mx-auto text-gray-600 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No IPOs Found</h3>
          <p className="text-gray-500 max-w-xs mx-auto">There are currently no IPOs matching your filter criteria.</p>
        </div>
      )}
    </div>
  );
}
