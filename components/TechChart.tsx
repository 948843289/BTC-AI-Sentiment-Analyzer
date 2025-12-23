
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { 
  createChart, 
  ColorType, 
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  ISeriesApi, 
  IChartApi, 
  UTCTimestamp,
  LineStyle,
  Time
} from 'lightweight-charts';
import { 
  PenTool, 
  Minus, 
  TrendingUp, 
  Eraser, 
  Eye, 
  EyeOff, 
  Activity, 
  BarChart,
  MousePointer2
} from 'lucide-react';
import { MarketCandle, Language } from '../types';
import { translations } from '../translations';

// --- TYPES & INTERFACES ---

type DrawingType = 'line' | 'ray';

interface Drawing {
  id: string;
  type: DrawingType;
  p1: { time: number; price: number };
  p2: { time: number; price: number };
}

interface TechChartProps {
  data: MarketCandle[];
  lang: Language;
}

// --- MATH & ALGO HELPERS ---

const calculateEMA = (data: MarketCandle[], period: number) => {
    if (data.length === 0) return [];
    const k = 2 / (period + 1);
    let ema = data[0].close;
    return data.map(d => {
        ema = d.close * k + ema * (1 - k);
        return { time: d.time as UTCTimestamp, value: ema };
    });
};

const calculateBollingerBands = (data: MarketCandle[], period: number = 20, multiplier: number = 2) => {
    return data.map((d, i) => {
        if (i < period - 1) return { time: d.time as UTCTimestamp, upper: undefined, lower: undefined, basis: undefined };
        const slice = data.slice(i - period + 1, i + 1);
        const mean = slice.reduce((sum, item) => sum + item.close, 0) / period;
        const squaredDiffs = slice.map(item => Math.pow(item.close - mean, 2));
        const variance = squaredDiffs.reduce((sum, item) => sum + item, 0) / period;
        const stdDev = Math.sqrt(variance);
        return {
            time: d.time as UTCTimestamp,
            upper: mean + multiplier * stdDev,
            lower: mean - multiplier * stdDev,
            basis: mean
        };
    });
};

export const TechChart: React.FC<TechChartProps> = ({ data, lang }) => {
  const t = translations[lang] || translations['en'];
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  
  const ema50Ref = useRef<ISeriesApi<"Line"> | null>(null);
  const ema200Ref = useRef<ISeriesApi<"Line"> | null>(null);
  const bbUpperRef = useRef<ISeriesApi<"Line"> | null>(null);
  const bbLowerRef = useRef<ISeriesApi<"Line"> | null>(null);
  
  const [showEMA, setShowEMA] = useState(true);
  const [showBB, setShowBB] = useState(false);
  const [drawMode, setDrawMode] = useState<'cursor' | 'line' | 'ray'>('cursor');
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [currentDrawing, setCurrentDrawing] = useState<Partial<Drawing> | null>(null);
  const [, setChartVersion] = useState(0); 
  const forceUpdate = useCallback(() => setChartVersion(v => v + 1), []);

  // 动态图例精度
  const formatValue = (val: number) => {
      if (val === 0) return '0.00';
      if (val < 0.000001) return val.toFixed(10);
      if (val < 0.0001) return val.toFixed(8);
      if (val < 0.01) return val.toFixed(6);
      if (val < 1) return val.toFixed(4);
      return val.toFixed(2);
  };

  useEffect(() => {
    if (!chartContainerRef.current || data.length === 0) return;
    
    if (chartRef.current) {
        try { chartRef.current.remove(); } catch(e) {}
        chartRef.current = null;
    }

    // 检测价格数量级以确定 Y 轴精度
    const samplePrice = data[data.length - 1].close;
    let precision = 2;
    let minMove = 0.01;
    
    if (samplePrice < 0.00001) { precision = 10; minMove = 0.0000000001; }
    else if (samplePrice < 0.001) { precision = 8; minMove = 0.00000001; }
    else if (samplePrice < 1) { precision = 6; minMove = 0.000001; }

    const chart = createChart(chartContainerRef.current, {
      layout: { background: { type: ColorType.Solid, color: '#1e293b' }, textColor: '#94a3b8' },
      grid: { vertLines: { color: '#334155', visible: false }, horzLines: { color: '#334155', visible: false } },
      width: chartContainerRef.current.clientWidth,
      height: 500,
      timeScale: { timeVisible: true, secondsVisible: false, rightOffset: 15 },
      crosshair: { mode: 1 },
      handleScroll: { mouseWheel: true, pressedMouseMove: true, vertTouchDrag: true, horzTouchDrag: true },
      handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
    });
    chartRef.current = chart;

    const candleSeries = chart.addSeries(CandlestickSeries, { 
      upColor: '#22c55e', 
      downColor: '#ef4444', 
      borderVisible: false, 
      wickUpColor: '#22c55e', 
      wickDownColor: '#ef4444',
      priceFormat: {
        type: 'price',
        precision: precision,
        minMove: minMove,
      }
    });
    candleSeriesRef.current = candleSeries;
    
    const volumeSeries = chart.addSeries(HistogramSeries, {
        color: '#26a69a',
        priceFormat: { type: 'volume' },
        priceScaleId: '', 
    });
    volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });

    const emaOption = { lineWidth: 2, crosshairMarkerVisible: false, priceFormat: { type: 'price' as const, precision, minMove } };
    const bbOption = { lineWidth: 1, lineStyle: LineStyle.Dotted, crosshairMarkerVisible: false, priceFormat: { type: 'price' as const, precision, minMove } };

    const ema50 = chart.addSeries(LineSeries, { ...emaOption, color: '#3b82f6' }); 
    const ema200 = chart.addSeries(LineSeries, { ...emaOption, color: '#f97316' }); 
    const bbUpper = chart.addSeries(LineSeries, { ...bbOption, color: '#22c55e' });
    const bbLower = chart.addSeries(LineSeries, { ...bbOption, color: '#ef4444' });
    
    ema50Ref.current = ema50;
    ema200Ref.current = ema200;
    bbUpperRef.current = bbUpper;
    bbLowerRef.current = bbLower;

    try {
        const processedData = data.map(d => ({ time: d.time as UTCTimestamp, open: d.open, high: d.high, low: d.low, close: d.close }));
        candleSeries.setData(processedData);
        volumeSeries.setData(data.map(d => ({
            time: d.time as UTCTimestamp,
            value: d.volume,
            color: d.close >= d.open ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)'
        })));

        const ema50Data = calculateEMA(data, 50);
        const ema200Data = calculateEMA(data, 200);
        const bbData = calculateBollingerBands(data);
        
        ema50.setData(ema50Data);
        ema200.setData(ema200Data);
        bbUpper.setData(bbData.map(d => ({ time: d.time, value: d.upper || NaN })).filter(d => !isNaN(d.value)));
        bbLower.setData(bbData.map(d => ({ time: d.time, value: d.lower || NaN })).filter(d => !isNaN(d.value)));

        chart.timeScale().fitContent();
    } catch (e) { console.warn(e); }

    const resizeObserver = new ResizeObserver(entries => {
        if (!chartRef.current || entries.length === 0) return;
        const newRect = entries[0].contentRect;
        chartRef.current.applyOptions({ width: newRect.width, height: newRect.height });
        forceUpdate();
    });
    resizeObserver.observe(chartContainerRef.current);
    
    chart.timeScale().subscribeVisibleTimeRangeChange(() => forceUpdate());

    return () => {
      resizeObserver.disconnect();
      chartRef.current?.remove();
    };
  }, [data, forceUpdate]);

  useEffect(() => {
     if (ema50Ref.current && ema200Ref.current) {
         ema50Ref.current.applyOptions({ visible: showEMA });
         ema200Ref.current.applyOptions({ visible: showEMA });
     }
     if (bbUpperRef.current && bbLowerRef.current) {
         bbUpperRef.current.applyOptions({ visible: showBB });
         bbLowerRef.current.applyOptions({ visible: showBB });
     }
  }, [showEMA, showBB]);

  const getChartCoords = (e: React.MouseEvent) => {
      if (!chartRef.current || !candleSeriesRef.current || !chartContainerRef.current) return null;
      const rect = chartContainerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const time = chartRef.current.timeScale().coordinateToTime(x);
      const price = candleSeriesRef.current.coordinateToPrice(y);
      return (time && price) ? { time: time as number, price } : null;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
      if (drawMode === 'cursor') return;
      const coords = getChartCoords(e);
      if (!coords) return;
      if (!currentDrawing) {
          setCurrentDrawing({ id: Date.now().toString(), type: drawMode, p1: coords, p2: coords });
      } else {
          setDrawings(prev => [...prev, { ...currentDrawing, p2: coords } as Drawing]);
          setCurrentDrawing(null);
          setDrawMode('cursor'); 
      }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
      if (!currentDrawing) return;
      const coords = getChartCoords(e);
      if (coords) setCurrentDrawing(prev => prev ? ({ ...prev, p2: coords }) : null);
  };

  const getPixelCoords = (time: number, price: number) => {
      if (!chartRef.current || !candleSeriesRef.current) return null;
      try {
        const x = chartRef.current.timeScale().timeToCoordinate(time as UTCTimestamp);
        const y = candleSeriesRef.current.priceToCoordinate(price);
        return (x === null || y === null) ? null : { x, y };
      } catch (e) { return null; }
  };

  return (
    <div className="bg-slate-800 p-1 rounded-xl border border-slate-700 shadow-lg flex flex-col mt-8">
      <div className="flex flex-col md:flex-row items-center justify-between p-3 border-b border-slate-700 bg-slate-800/50 rounded-t-xl gap-4 md:gap-0">
        <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <BarChart className="w-4 h-4 text-indigo-400" /> {t.quantLayers}
             </div>
             <div className="flex gap-2">
                 <button onClick={() => setShowEMA(!showEMA)} className={`flex items-center gap-1 px-2 py-1 rounded text-xs border transition-colors ${showEMA ? 'bg-blue-500/20 text-blue-400 border-blue-500/50' : 'bg-slate-900 text-slate-500 border-slate-700'}`}>
                    {showEMA ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />} {t.ema}
                 </button>
                 <button onClick={() => setShowBB(!showBB)} className={`flex items-center gap-1 px-2 py-1 rounded text-xs border transition-colors ${showBB ? 'bg-green-500/20 text-green-400 border-green-500/50' : 'bg-slate-900 text-slate-500 border-slate-700'}`}>
                    {showBB ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />} {t.bb}
                 </button>
             </div>
        </div>
        <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <PenTool className="w-4 h-4 text-orange-400" /> {t.drawTools}
             </div>
             <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-700">
                 <button onClick={() => setDrawMode('cursor')} className={`p-1.5 rounded ${drawMode === 'cursor' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}>
                    <MousePointer2 className="w-4 h-4" />
                 </button>
                 <div className="w-px bg-slate-700 mx-1"></div>
                 <button onClick={() => setDrawMode('line')} className={`p-1.5 rounded ${drawMode === 'line' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>
                    <TrendingUp className="w-4 h-4" />
                 </button>
                 <button onClick={() => setDrawMode('ray')} className={`p-1.5 rounded ${drawMode === 'ray' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>
                    <Minus className="w-4 h-4" />
                 </button>
                 <div className="w-px bg-slate-700 mx-1"></div>
                 <button onClick={() => setDrawings([])} className="p-1.5 rounded text-red-400 hover:bg-red-500/20 hover:text-red-300">
                    <Eraser className="w-4 h-4" />
                 </button>
             </div>
        </div>
      </div>
      <div className="relative w-full h-[500px] select-none group overflow-hidden bg-[#1e293b]">
        <div ref={chartContainerRef} className="w-full h-full" />
        <div className={`absolute inset-0 z-10 outline-none ${drawMode !== 'cursor' ? 'cursor-crosshair' : 'cursor-default pointer-events-none'}`} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove}>
            <svg className="w-full h-full overflow-visible pointer-events-none">
                {drawings.map((d) => {
                    const c1 = getPixelCoords(d.p1.time, d.p1.price);
                    const c2 = getPixelCoords(d.p2.time, d.p2.price);
                    if (!c1 || !c2) return null;
                    if (d.type === 'line') return <line key={d.id} x1={c1.x} y1={c1.y} x2={c2.x} y2={c2.y} stroke="#facc15" strokeWidth="2" />;
                    if (d.type === 'ray') return <line key={d.id} x1={0} y1={c1.y} x2="100%" y2={c1.y} stroke="#f472b6" strokeWidth="2" strokeDasharray="5,5" />;
                    return null;
                })}
                {currentDrawing && currentDrawing.p1 && currentDrawing.p2 && (
                    (() => {
                        const c1 = getPixelCoords(currentDrawing.p1!.time, currentDrawing.p1!.price);
                        const c2 = getPixelCoords(currentDrawing.p2!.time, currentDrawing.p2!.price);
                        if (!c1 || !c2) return null;
                        if (currentDrawing.type === 'line') return <line x1={c1.x} y1={c1.y} x2={c2.x} y2={c2.y} stroke="#facc15" strokeWidth="2" opacity={0.6} />;
                        if (currentDrawing.type === 'ray') return <line x1={0} y1={c1.y} x2="100%" y2={c1.y} stroke="#f472b6" strokeWidth="2" strokeDasharray="5,5" opacity={0.6} />;
                    })()
                )}
            </svg>
        </div>
        <div className="absolute top-4 left-4 pointer-events-none z-20 flex flex-col gap-1 text-[10px] font-mono">
            {showEMA && data.length > 0 && (
                <>
                  <div className="flex items-center gap-1.5 bg-slate-900/60 px-2 py-0.5 rounded text-blue-400 border border-blue-500/20">
                    <div className="w-2 h-0.5 bg-blue-500"></div> EMA 50: {formatValue(calculateEMA(data, 50).pop()?.value || 0)}
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-900/60 px-2 py-0.5 rounded text-orange-400 border border-orange-500/20">
                    <div className="w-2 h-0.5 bg-orange-500"></div> EMA 200: {formatValue(calculateEMA(data, 200).pop()?.value || 0)}
                  </div>
                </>
            )}
            {showBB && (
                  <div className="flex items-center gap-1.5 bg-slate-900/60 px-2 py-0.5 rounded text-green-400 border border-green-500/20">
                    <div className="w-2 h-0.5 border-t border-green-500 border-dashed"></div> BB (20, 2)
                  </div>
            )}
        </div>
      </div>
    </div>
  );
};
