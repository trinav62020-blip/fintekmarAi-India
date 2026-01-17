import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, LineData, IPriceLine, LogicalRange } from 'lightweight-charts';
import { Candlestick, ChartSettings, ChartLayout, Drawing } from '../types';
import { 
  Settings, Eye, EyeOff, ZoomIn, ZoomOut, RotateCcw, 
  Save, Trash2, Layout, Minus, TrendingUp, 
  MousePointer2, Eraser, Download, Check, Palette, ChevronDown, X,
  SearchCode, Maximize2
} from 'lucide-react';

interface ChartProps {
  data: Candlestick[];
  symbol: string;
}

function calculateEMA(data: { value: number; time: any }[], period: number): LineData[] {
  if (data.length === 0) return [];
  const k = 2 / (period + 1);
  let emaValue = data[0].value;
  const results: LineData[] = [{ time: data[0].time, value: emaValue }];
  
  for (let i = 1; i < data.length; i++) {
    emaValue = data[i].value * k + emaValue * (1 - k);
    results.push({ time: data[i].time, value: emaValue });
  }
  return results;
}

const STORAGE_KEY_LAYOUTS = 'fintekmarAi_chart_layouts';
const STORAGE_KEY_DRAWINGS = 'fintekmarAi_current_drawings';
const STORAGE_KEY_SETTINGS = 'fintekmarAi_chart_settings';

export default React.memo(function StockChart({ data, symbol }: ChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<any>(null);
  
  const [hoverData, setHoverData] = useState<Candlestick | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showLayouts, setShowLayouts] = useState(false);
  const [activeTool, setActiveTool] = useState<'none' | 'horizontal' | 'trend' | 'zoom'>('none');
  
  // Selection box state for drag-to-zoom
  const [selectionBox, setSelectionBox] = useState<{ startX: number; startY: number; endX: number; endY: number } | null>(null);

  // Persistence Initialization
  const [drawings, setDrawings] = useState<Drawing[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DRAWINGS);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [settings, setSettings] = useState<ChartSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      return saved ? JSON.parse(saved) : { timeFrame: '15m', indicators: ['EMA20', 'EMA50'] };
    } catch { return { timeFrame: '15m', indicators: ['EMA20', 'EMA50'] }; }
  });

  const [layouts, setLayouts] = useState<ChartLayout[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LAYOUTS);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [currentLayoutId, setCurrentLayoutId] = useState<string | null>(null);
  const [toolConfig, setToolConfig] = useState({ color: '#2962FF', thickness: 2 });
  const [showToolSettings, setShowToolSettings] = useState(false);
  const [previewLine, setPreviewLine] = useState<Drawing | null>(null);
  const tempTrendLineRef = useRef<{ start: { time: number; value: number } | null }>({ start: null });

  // Sync to Storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DRAWINGS, JSON.stringify(drawings));
  }, [drawings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LAYOUTS, JSON.stringify(layouts));
  }, [layouts]);

  useEffect(() => {
    if (!chartContainerRef.current || !data.length) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#131722' },
        textColor: '#d1d4dc',
        fontFamily: 'Plus Jakarta Sans',
      },
      grid: {
        vertLines: { color: 'rgba(42, 46, 57, 0.1)' },
        horzLines: { color: 'rgba(42, 46, 57, 0.1)' },
      },
      rightPriceScale: { 
        borderColor: 'rgba(197, 203, 206, 0.05)', 
        autoScale: true,
        scaleMargins: { top: 0.1, bottom: 0.2 }
      },
      timeScale: { 
        borderColor: 'rgba(197, 203, 206, 0.05)', 
        timeVisible: true, 
        shiftVisibleRangeOnNewBar: true,
      },
      crosshair: {
        mode: 0,
        vertLine: { width: 1, color: '#2962FF', style: 3, labelBackgroundColor: '#2962FF' },
        horzLine: { width: 1, color: '#2962FF', style: 3, labelBackgroundColor: '#2962FF' },
      },
      handleScroll: { mouseWheel: true, pressedMouseMove: true },
      handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
    });

    chartRef.current = chart;
    const chartAny = chart as any;

    const candleSeries = chartAny.addCandlestickSeries({
      upColor: '#26a69a', downColor: '#ef5350', borderVisible: false, wickUpColor: '#26a69a', wickDownColor: '#ef5350',
    });
    candleSeriesRef.current = candleSeries;

    const volumeSeries = chartAny.addHistogramSeries({
      color: '#26a69a', priceFormat: { type: 'volume' }, priceScaleId: '', 
    });
    volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });

    const sortedData = [...data].sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
    const formattedData = sortedData.map(d => ({
      time: Math.floor(new Date(d.time).getTime() / 1000) as any,
      open: d.open, high: d.high, low: d.low, close: d.close,
    }));

    const volumeData = sortedData.map(d => ({
      time: Math.floor(new Date(d.time).getTime() / 1000) as any,
      value: d.volume,
      color: d.close >= d.open ? 'rgba(38, 166, 154, 0.2)' : 'rgba(239, 83, 80, 0.2)',
    }));

    candleSeries.setData(formattedData);
    volumeSeries.setData(volumeData);

    const closeData = formattedData.map(d => ({ time: d.time, value: d.close }));
    if (settings.indicators.includes('EMA20')) {
      const ema20 = chartAny.addLineSeries({ color: '#2962FF', lineWidth: 1, title: 'EMA 20', lastValueVisible: false, priceLineVisible: false });
      ema20.setData(calculateEMA(closeData, 20));
    }
    if (settings.indicators.includes('EMA50')) {
      const ema50 = chartAny.addLineSeries({ color: '#FFAB00', lineWidth: 1, title: 'EMA 50', lastValueVisible: false, priceLineVisible: false });
      ema50.setData(calculateEMA(closeData, 50));
    }
    if (settings.indicators.includes('EMA200')) {
      const ema200 = chartAny.addLineSeries({ color: '#D500F9', lineWidth: 1, title: 'EMA 200', lastValueVisible: false, priceLineVisible: false });
      ema200.setData(calculateEMA(closeData, 200));
    }

    const allDrawings = previewLine ? [...drawings, previewLine] : drawings;
    allDrawings.forEach(d => {
      if (d.type === 'horizontal' && d.price) {
        candleSeries.createPriceLine({
          price: d.price,
          color: d.color,
          lineWidth: d.lineWidth,
          lineStyle: d.id === 'preview' ? 2 : 0,
          axisLabelVisible: true,
          title: d.id === 'preview' ? 'PREVIEW' : '',
        });
      } else if (d.type === 'trend' && d.points) {
        const line = chartAny.addLineSeries({ 
          color: d.color, 
          lineWidth: d.lineWidth, 
          lineStyle: d.id === 'preview' ? 2 : 0, 
          lastValueVisible: false, 
          priceLineVisible: false 
        });
        line.setData(d.points);
      }
    });

    chart.subscribeCrosshairMove(param => {
      if (!param.time || param.point === undefined) {
        setHoverData(null);
      } else {
        const d = data.find(item => Math.floor(new Date(item.time).getTime() / 1000) === (param.time as number));
        if (d) setHoverData(d);
        if (activeTool === 'trend' && tempTrendLineRef.current.start) {
          const price = candleSeries.coordinateToPrice(param.point.y);
          if (price !== null) {
            setPreviewLine({
              id: 'preview',
              type: 'trend',
              points: [tempTrendLineRef.current.start, { time: param.time as number, value: price }],
              color: toolConfig.color,
              lineWidth: toolConfig.thickness
            });
          }
        }
      }
    });

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth, height: chartContainerRef.current.clientHeight });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data, settings.indicators, drawings, previewLine, toolConfig, activeTool]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeTool !== 'zoom') return;
    const rect = chartContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setSelectionBox({ startX: x, startY: y, endX: x, endY: y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (activeTool === 'zoom' && selectionBox) {
      const rect = chartContainerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setSelectionBox({ ...selectionBox, endX: e.clientX - rect.left, endY: e.clientY - rect.top });
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (activeTool === 'zoom' && selectionBox && chartRef.current) {
      const timeScale = chartRef.current.timeScale();
      const logicalStart = timeScale.coordinateToLogical(selectionBox.startX);
      const logicalEnd = timeScale.coordinateToLogical(selectionBox.endX);
      
      if (logicalStart !== null && logicalEnd !== null) {
        const range: LogicalRange = {
          from: Math.min(logicalStart, logicalEnd) as any,
          to: Math.max(logicalStart, logicalEnd) as any
        };
        timeScale.setVisibleLogicalRange(range);
      }
      setSelectionBox(null);
      setActiveTool('none');
    }
  };

  const handleChartClick = useCallback((e: React.MouseEvent) => {
    if (activeTool === 'none' || activeTool === 'zoom' || !chartRef.current || !candleSeriesRef.current) return;
    const rect = chartContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const timeScale = chartRef.current.timeScale();
    const logical = timeScale.coordinateToLogical(x);
    const price = candleSeriesRef.current.coordinateToPrice(y);
    if (logical === null || price === null) return;
    const unixTime = (timeScale as any).logicalToTime(logical) as number;

    if (activeTool === 'horizontal') {
      const newDrawing: Drawing = { id: Date.now().toString(), type: 'horizontal', price, color: toolConfig.color, lineWidth: toolConfig.thickness };
      setDrawings(prev => [...prev, newDrawing]);
      setActiveTool('none');
    } else if (activeTool === 'trend') {
      if (!tempTrendLineRef.current.start) {
        tempTrendLineRef.current.start = { time: unixTime, value: price };
      } else {
        const newDrawing: Drawing = { 
          id: Date.now().toString(), 
          type: 'trend', 
          points: [tempTrendLineRef.current.start, { time: unixTime, value: price }], 
          color: toolConfig.color, 
          lineWidth: toolConfig.thickness 
        };
        setDrawings(prev => [...prev, newDrawing]);
        tempTrendLineRef.current.start = null;
        setPreviewLine(null);
        setActiveTool('none');
      }
    }
  }, [activeTool, toolConfig]);

  const saveLayout = useCallback(() => {
    const name = prompt('Enter a name for this chart layout:');
    if (!name) return;
    const newLayout: ChartLayout = { 
      id: Date.now().toString(), 
      name, 
      timeFrame: settings.timeFrame, 
      indicators: settings.indicators, 
      drawings, 
      lastUsed: Date.now() 
    };
    setLayouts(prev => [...prev, newLayout]);
    setCurrentLayoutId(newLayout.id);
  }, [settings, drawings]);

  const loadLayout = useCallback((layout: ChartLayout) => {
    setSettings({ timeFrame: layout.timeFrame, indicators: layout.indicators });
    setDrawings(layout.drawings);
    setCurrentLayoutId(layout.id);
    setShowLayouts(false);
  }, []);

  const deleteLayout = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this layout permanently?')) {
      setLayouts(prev => prev.filter(l => l.id !== id));
      if (currentLayoutId === id) setCurrentLayoutId(null);
    }
  }, [currentLayoutId]);

  const displayData = useMemo(() => hoverData || (data.length > 0 ? data[data.length - 1] : null), [hoverData, data]);

  return (
    <div className="bg-[#131722] rounded-2xl border border-[#1e222d] shadow-2xl relative overflow-hidden flex flex-row group select-none">
      
      {/* Sidebar Tool Selection */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2 p-1.5 glass-panel rounded-2xl shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button 
          onClick={() => { setActiveTool('none'); setPreviewLine(null); tempTrendLineRef.current.start = null; }}
          className={`p-2.5 rounded-xl transition-all btn-interact ${activeTool === 'none' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-gray-500 hover:text-white'}`}
          title="Pointer"
        ><MousePointer2 size={18} /></button>
        <button 
          onClick={() => { setActiveTool('horizontal'); tempTrendLineRef.current.start = null; }}
          className={`p-2.5 rounded-xl transition-all btn-interact ${activeTool === 'horizontal' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-gray-500 hover:text-white'}`}
          title="S/R Line"
        ><Minus size={18} /></button>
        <button 
          onClick={() => { setActiveTool('trend'); tempTrendLineRef.current.start = null; }}
          className={`p-2.5 rounded-xl transition-all btn-interact ${activeTool === 'trend' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-gray-500 hover:text-white'}`}
          title="Trend Ray"
        ><TrendingUp size={18} /></button>
        <button 
          onClick={() => { setActiveTool('zoom'); tempTrendLineRef.current.start = null; setPreviewLine(null); }}
          className={`p-2.5 rounded-xl transition-all btn-interact ${activeTool === 'zoom' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-gray-500 hover:text-white'}`}
          title="Box Zoom"
        ><SearchCode size={18} /></button>
        
        <div className="h-px bg-white/5 mx-2 my-1" />
        <button 
          onClick={() => setShowToolSettings(!showToolSettings)}
          className={`p-2.5 rounded-xl transition-all btn-interact ${showToolSettings ? 'bg-blue-600/20 text-blue-400' : 'text-gray-500 hover:text-white'}`}
        ><Palette size={18} /></button>
        <button 
          onClick={() => { if(confirm('Clear Board?')) setDrawings([]); }}
          className="p-2.5 rounded-xl text-gray-500 hover:text-red-400 transition-all btn-interact"
        ><Eraser size={18} /></button>
      </div>

      <div className="flex-1 relative flex flex-col">
        {/* Chart Header Info */}
        <div className="absolute top-8 left-20 z-10 pointer-events-none">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-black tracking-tighter text-white flex items-center gap-2">
              {symbol} <span className="text-[10px] text-gray-500 font-bold tracking-widest bg-[#1e222d] px-2 py-0.5 rounded uppercase">NSE</span>
            </h2>
            <div className="px-2.5 py-1 bg-blue-600 text-white text-[9px] font-black rounded uppercase tracking-tighter animate-pulse shadow-lg shadow-blue-600/20">LIVE</div>
          </div>
          
          {displayData && (
            <div className="flex gap-4 mt-3 text-[11px] font-mono tracking-tighter">
              <span className="text-gray-500">O<span className="ml-1 text-white">{displayData.open.toFixed(1)}</span></span>
              <span className="text-gray-500">H<span className="ml-1 text-[#26a69a]">{displayData.high.toFixed(1)}</span></span>
              <span className="text-gray-500">L<span className="ml-1 text-[#ef5350]">{displayData.low.toFixed(1)}</span></span>
              <span className="text-gray-500 font-bold">C<span className={`ml-1 ${displayData.close >= displayData.open ? 'text-[#26a69a]' : 'text-[#ef5350]'}`}>{displayData.close.toFixed(1)}</span></span>
            </div>
          )}
        </div>

        {/* Global Chart Controls */}
        <div className="absolute top-8 right-8 z-20 flex items-center gap-3">
          <div className="flex gap-1 glass-panel p-1 rounded-xl">
            <button 
              onClick={() => setShowLayouts(!showLayouts)} 
              className={`p-2 rounded-lg btn-interact ${showLayouts ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
              title="Layout Manager"
            >
              <Layout size={16} />
            </button>
            <button 
              onClick={saveLayout} 
              className="p-2 text-gray-400 hover:text-white btn-interact"
              title="Save Current Layout"
            >
              <Save size={16} />
            </button>
          </div>
          <div className="flex gap-1 glass-panel p-1 rounded-xl">
            <button onClick={() => (chartRef.current?.timeScale() as any)?.zoomIn(0.2)} className="p-2 text-gray-400 hover:text-white btn-interact"><ZoomIn size={16} /></button>
            <button onClick={() => (chartRef.current?.timeScale() as any)?.zoomOut(0.2)} className="p-2 text-gray-400 hover:text-white btn-interact"><ZoomOut size={16} /></button>
            <button onClick={() => chartRef.current?.timeScale().resetTimeScale()} className="p-2 text-gray-400 hover:text-white btn-interact" title="Reset Scale"><RotateCcw size={16} /></button>
          </div>
          <button onClick={() => setShowSettings(!showSettings)} className={`p-2 rounded-xl glass-panel btn-interact ${showSettings ? 'text-blue-400 border-blue-500/50' : 'text-gray-400 hover:text-white'}`}><Settings size={18} /></button>
        </div>

        {/* Layouts Panel Overlay */}
        {showLayouts && (
          <div className="absolute top-20 right-28 z-50 w-80 glass-panel rounded-2xl p-5 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Saved Layouts</h4>
              <button onClick={() => setShowLayouts(false)} className="text-gray-600 hover:text-white"><X size={14} /></button>
            </div>
            
            <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
              {layouts.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-xs text-gray-600 italic">No saved layouts found</p>
                </div>
              ) : layouts.map(l => (
                <div 
                  key={l.id} 
                  onClick={() => loadLayout(l)}
                  className={`group flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                    currentLayoutId === l.id 
                      ? 'bg-blue-600/10 border-blue-500/40' 
                      : 'bg-[#1e222d]/40 border-transparent hover:border-[#2a2e39] hover:bg-[#1e222d]'
                  }`}
                >
                  <div className="flex-1">
                    <p className={`text-sm font-bold ${currentLayoutId === l.id ? 'text-blue-400' : 'text-white'}`}>{l.name}</p>
                    <div className="flex gap-3 mt-1 opacity-60">
                      <span className="text-[9px] font-bold uppercase">{l.indicators.length} Indicators</span>
                      <span className="text-[9px] font-bold uppercase">{l.drawings.length} Drawings</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentLayoutId === l.id && <Check size={14} className="text-blue-500" />}
                    <button 
                      onClick={(e) => deleteLayout(l.id, e)}
                      className="p-2 rounded-lg opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-500 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <button 
              onClick={saveLayout}
              className="mt-4 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all btn-interact"
            >
              Save New Layout
            </button>
          </div>
        )}

        {/* Selection Box for Zoom */}
        {selectionBox && (
          <div 
            className="absolute border border-blue-500 bg-blue-500/10 pointer-events-none z-40 rounded shadow-lg shadow-blue-500/10"
            style={{
              left: Math.min(selectionBox.startX, selectionBox.endX),
              top: Math.min(selectionBox.startY, selectionBox.endY),
              width: Math.abs(selectionBox.endX - selectionBox.startX),
              height: Math.abs(selectionBox.endY - selectionBox.startY)
            }}
          />
        )}

        {/* Chart Canvas */}
        <div 
          ref={chartContainerRef} 
          className={`w-full h-[600px] ${activeTool !== 'none' ? 'cursor-crosshair' : ''}`} 
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onClick={handleChartClick} 
        />

        {/* Floating Tool Settings Panel */}
        {showToolSettings && (
          <div className="absolute left-20 top-24 z-40 w-56 glass-panel rounded-2xl p-5 shadow-2xl animate-in slide-in-from-left-4 duration-300">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Overlay Stylus</h4>
            <div className="space-y-4">
              <div className="flex gap-2.5">
                {['#2962FF', '#26a69a', '#ef5350', '#FFAB00', '#D500F9'].map(c => (
                  <button key={c} onClick={() => setToolConfig(prev => ({...prev, color: c}))} className={`w-5 h-5 rounded-full border-2 transition-all ${toolConfig.color === c ? 'scale-125 border-white shadow-lg' : 'border-transparent opacity-60'}`} style={{ backgroundColor: c }} />
                ))}
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] text-gray-400 font-bold"><span>Thickness</span><span>{toolConfig.thickness}px</span></div>
                <input type="range" min="1" max="5" value={toolConfig.thickness} onChange={(e) => setToolConfig(prev => ({...prev, thickness: parseInt(e.target.value)}))} className="w-full h-1 bg-white/5 rounded-full appearance-none accent-blue-600" />
              </div>
            </div>
          </div>
        )}

        {/* Guidance Feedback Overlay */}
        {activeTool !== 'none' && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 glass-panel text-white px-6 py-3 rounded-full text-xs font-black shadow-2xl z-30 flex items-center gap-3 animate-float border-blue-500/30 backdrop-blur-xl">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></div>
            <span className="tracking-tight uppercase">
              {activeTool === 'horizontal' ? 'Place Support/Resistance Marker' : 
               activeTool === 'zoom' ? 'Drag a box to expand timeframe' :
               !tempTrendLineRef.current.start ? 'Select Trend Origin' : 'Anchor Trend Target'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
});