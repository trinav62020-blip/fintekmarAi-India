import React from 'react';
import { AnalysisResult } from '../types';
import { ShieldCheck, Target, ChevronDown, Info } from 'lucide-react';

interface AnalysisPanelProps {
  analysis: AnalysisResult | null;
  loading: boolean;
}

export default function AnalysisPanel({ analysis, loading }: AnalysisPanelProps) {
  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between mb-4">
           <div className="h-4 bg-[#2a2e39] rounded w-1/2 animate-pulse"></div>
           <div className="h-6 bg-[#2a2e39] rounded w-1/4 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="h-16 bg-[#2a2e39] rounded-xl animate-pulse"></div>
          <div className="h-16 bg-[#2a2e39] rounded-xl animate-pulse"></div>
        </div>
        <div className="space-y-3">
          <div className="h-10 bg-[#2a2e39] rounded animate-pulse"></div>
          <div className="h-10 bg-[#2a2e39] rounded animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="glass-panel rounded-2xl p-6 space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-600/20 rounded-xl">
            <ShieldCheck className="text-blue-400" size={18} />
          </div>
          <h3 className="text-sm font-black text-white uppercase tracking-tighter">AI Terminal Call</h3>
        </div>
        <div className={`px-2.5 py-1 rounded-lg font-black text-[10px] tracking-widest ${
          analysis.signal === 'BULL' ? 'bg-[#26a69a]/10 text-[#26a69a] border border-[#26a69a]/20' : 
          analysis.signal === 'BEAR' ? 'bg-[#ef5350]/10 text-[#ef5350] border border-[#ef5350]/20' : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
        }`}>
          {analysis.signal} ({analysis.confidence}%)
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#1e222d]/40 border border-[#2a2e39] p-4 rounded-xl">
          <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-1">Entry Range</p>
          <p className="text-lg font-black text-white font-mono">₹{analysis.entry.toLocaleString()}</p>
        </div>
        <div className="bg-[#1e222d]/40 border border-[#2a2e39] p-4 rounded-xl">
          <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-1">Stop Loss</p>
          <p className="text-lg font-black text-rose-500 font-mono">₹{analysis.exit.toLocaleString()}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Growth Horizons</h4>
          <Target size={12} className="text-gray-600" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center p-3.5 bg-[#171b26]/60 rounded-xl border-l-4 border-yellow-500/50 group hover:bg-[#1e222d] transition-all cursor-pointer">
            <span className="text-[11px] font-bold text-gray-300">Intraday / Short</span>
            <span className="font-black text-white font-mono">₹{analysis.targetShort.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center p-3.5 bg-[#171b26]/60 rounded-xl border-l-4 border-blue-500/50 group hover:bg-[#1e222d] transition-all cursor-pointer">
            <span className="text-[11px] font-bold text-gray-300">Medium Horizon</span>
            <span className="font-black text-white font-mono">₹{analysis.targetMid.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center p-3.5 bg-blue-600/10 rounded-xl border border-blue-500/20 border-l-4 border-blue-500 group hover:bg-blue-600/20 transition-all cursor-pointer">
            <span className="text-[11px] font-black text-blue-400 uppercase tracking-tight">Multibagger Path</span>
            <span className="font-black text-blue-400 font-mono">₹{analysis.targetLong.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.15em] mb-2">Resistances</p>
          {[...analysis.resistance].reverse().map((r, i) => (
            <div key={i} className="flex justify-between items-center text-[10px] bg-rose-500/5 px-2.5 py-1.5 rounded-lg border border-rose-500/10">
              <span className="font-bold text-rose-500/60 uppercase">R{analysis.resistance.length - i}</span>
              <span className="font-mono font-bold text-rose-400">₹{r.toFixed(0)}</span>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.15em] mb-2">Supports</p>
          {analysis.support.map((s, i) => (
            <div key={i} className="flex justify-between items-center text-[10px] bg-emerald-500/5 px-2.5 py-1.5 rounded-lg border border-emerald-500/10">
              <span className="font-bold text-emerald-500/60 uppercase">S{i+1}</span>
              <span className="font-mono font-bold text-emerald-400">₹{s.toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 bg-[#0b0e11] rounded-2xl border border-[#2a2e39] relative group">
        <div className="absolute top-3 right-3 opacity-20"><Info size={12} /></div>
        <h4 className="text-[9px] font-black text-gray-600 uppercase tracking-widest mb-2">Mathematical Logic</h4>
        <p className="text-[10px] text-gray-400 leading-relaxed font-medium line-clamp-4 italic">
          "{analysis.reasoning}"
        </p>
      </div>
    </div>
  );
}