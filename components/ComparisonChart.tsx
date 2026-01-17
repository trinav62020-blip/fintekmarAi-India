
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ComparisonSeries } from '../types';

interface ComparisonChartProps {
  series: ComparisonSeries[];
}

export default function ComparisonChart({ series }: ComparisonChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoverInfo, setHoverInfo] = useState<{ time: string; values: { symbol: string; change: number; color: string }[] } | null>(null);

  useEffect(() => {
    if (!containerRef.current || !series.length || !series[0].data.length) return;

    const margin = { top: 40, right: 80, bottom: 40, left: 40 };
    const width = containerRef.current.clientWidth - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    d3.select(containerRef.current).select('svg').remove();

    const svg = d3.select(containerRef.current)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Normalize data to percentage change from start
    const normalizedSeries = series.map(s => {
      const startPrice = s.data[0].open;
      return {
        ...s,
        points: s.data.map(d => ({
          time: d.time,
          change: ((d.close - startPrice) / startPrice) * 100
        }))
      };
    });

    const allPoints = normalizedSeries.flatMap(s => s.points);
    
    const x = d3.scaleTime()
      .domain(d3.extent(series[0].data, d => new Date(d.time)) as [Date, Date])
      .range([0, width]);

    const y = d3.scaleLinear()
      .domain([d3.min(allPoints, p => p.change)! - 1, d3.max(allPoints, p => p.change)! + 1])
      .range([height, 0]);

    // Grid lines
    svg.append('g')
      .attr('class', 'grid')
      .attr('opacity', 0.05)
      .call(d3.axisLeft(y).tickSize(-width).tickFormat(() => ''));

    // Axes
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .attr('class', 'text-gray-500')
      .call(d3.axisBottom(x).ticks(8).tickFormat(d => d3.timeFormat('%H:%M')(d as Date)));

    svg.append('g')
      .attr('transform', `translate(${width},0)`)
      .attr('class', 'text-gray-500')
      .call(d3.axisRight(y).tickFormat(d => d + '%'));

    // Zero Line
    svg.append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', y(0))
      .attr('y2', y(0))
      .attr('stroke', '#363a45')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4,4');

    // Lines
    const lineGenerator = d3.line<{ time: string; change: number }>()
      .x(d => x(new Date(d.time)))
      .y(d => y(d.change))
      .curve(d3.curveMonotoneX);

    normalizedSeries.forEach(s => {
      svg.append('path')
        .datum(s.points)
        .attr('fill', 'none')
        .attr('stroke', s.color)
        .attr('stroke-width', 2.5)
        .attr('d', lineGenerator);
      
      // Label at the end of the line
      const lastPoint = s.points[s.points.length - 1];
      svg.append('text')
        .attr('x', width + 5)
        .attr('y', y(lastPoint.change))
        .attr('dy', '0.35em')
        .attr('fill', s.color)
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .text(s.symbol);
    });

    // Hover logic
    const overlay = svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', 'transparent');

    const rule = svg.append('line')
      .attr('stroke', '#787b86')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3')
      .style('visibility', 'hidden');

    overlay.on('mousemove', (event) => {
      const [mx] = d3.pointer(event);
      const mouseDate = x.invert(mx);
      
      // Find the closest index based on the first series
      const bisectDate = d3.bisector((d: any) => new Date(d.time)).left;
      const idx = bisectDate(series[0].data, mouseDate);
      const d0 = series[0].data[idx - 1];
      const d1 = series[0].data[idx];
      if (!d0 || !d1) return;
      const d = (mouseDate.getTime() - new Date(d0.time).getTime() > new Date(d1.time).getTime() - mouseDate.getTime()) ? d1 : d0;

      const cx = x(new Date(d.time));
      rule.attr('x1', cx).attr('x2', cx).attr('y1', 0).attr('y2', height).style('visibility', 'visible');

      const values = normalizedSeries.map(s => {
        const point = s.points.find(p => p.time === d.time);
        return {
          symbol: s.symbol,
          change: point?.change || 0,
          color: s.color
        };
      });

      setHoverInfo({
        time: new Date(d.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        values
      });
    });

    overlay.on('mouseleave', () => {
      rule.style('visibility', 'hidden');
      setHoverInfo(null);
    });

  }, [series]);

  return (
    <div className="bg-[#1e222d] border border-[#363a45] rounded-xl p-6 shadow-2xl relative">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">Performance Comparison</h3>
          <p className="text-xs text-gray-500 mt-1">Normalized to 0% at start of period</p>
        </div>
        {hoverInfo && (
          <div className="flex gap-4 items-center bg-[#131722]/80 backdrop-blur-sm p-3 rounded-lg border border-[#363a45] animate-in fade-in zoom-in duration-200">
            <span className="text-xs font-bold text-gray-400 border-r border-[#363a45] pr-3 mr-1">{hoverInfo.time}</span>
            {hoverInfo.values.map(v => (
              <div key={v.symbol} className="flex flex-col items-center">
                <span className="text-[10px] font-bold" style={{ color: v.color }}>{v.symbol}</span>
                <span className={`text-xs font-mono font-bold ${v.change >= 0 ? 'text-[#26a69a]' : 'text-[#ef5350]'}`}>
                  {v.change >= 0 ? '+' : ''}{v.change.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div ref={containerRef} className="w-full h-[500px]" />
    </div>
  );
}
