import React, { useMemo } from 'react';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';
import { Zap, Layers, ArrowLeftRight, Gauge } from 'lucide-react';
import { KeyIndicators, Language } from '../types';
import { translations } from '../translations';

interface IndicatorGridProps {
  indicators: KeyIndicators;
  lang: Language;
}

const SmallChart: React.FC<{ type: 'positive' | 'negative' | 'neutral', trend: 'up' | 'down' | 'flat' }> = ({ type, trend }) => {
  const data = useMemo(() => {
    const points = [];
    let current = 50;
    for (let i = 0; i < 20; i++) {
      let change = (Math.random() - 0.5) * 10;
      if (trend === 'up') change += 2;
      if (trend === 'down') change -= 2;
      
      current += change;
      if (current < 0) current = 0;
      if (current > 100) current = 100;
      
      points.push({ val: current });
    }
    return points;
  }, [trend]);

  const color = type === 'positive' ? '#4ade80' : type === 'negative' ? '#f87171' : '#fbbf24';

  return (
    <div className="h-12 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`grad-${type}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.4}/>
              <stop offset="100%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Area 
            type="monotone" 
            dataKey="val" 
            stroke={color} 
            strokeWidth={2} 
            fill={`url(#grad-${type})`} 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const IndicatorGrid: React.FC<IndicatorGridProps> = ({ indicators, lang }) => {
  const t = translations[lang];
  
  const getFundingStyle = (rate: string) => {
    if (rate.includes('-')) return { type: 'negative' as const, trend: 'down' as const, color: 'text-red-400' };
    if (parseFloat(rate) > 0.03) return { type: 'positive' as const, trend: 'up' as const, color: 'text-green-400' };
    return { type: 'neutral' as const, trend: 'flat' as const, color: 'text-green-400' };
  };

  const getFlowStyle = (flow: string) => {
    if (flow.includes('-') || flow.toLowerCase().includes('out')) return { type: 'negative' as const, trend: 'down' as const, color: 'text-red-400' };
    return { type: 'positive' as const, trend: 'up' as const, color: 'text-green-400' };
  };
  
  const getTrendStyle = (trend: string) => {
     if (trend.toLowerCase() === 'rising') return { type: 'positive' as const, trend: 'up' as const, color: 'text-green-400' };
     if (trend.toLowerCase() === 'falling') return { type: 'negative' as const, trend: 'down' as const, color: 'text-red-400' };
     return { type: 'neutral' as const, trend: 'flat' as const, color: 'text-yellow-400' };
  };

  const funding = getFundingStyle(indicators.fundingRate);
  const flow = getFlowStyle(indicators.etfFlow);
  const fear = getTrendStyle(indicators.fearGreedTrend);

  const oiColor = indicators.openInterest.includes('B') ? 'text-blue-400' : 'text-slate-400';

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      
      {/* Funding Rate */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-md flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase mb-1">
            <Zap className="w-3 h-3" /> {t.fundRate}
          </div>
          <div className={`text-lg font-bold ${funding.color}`}>{indicators.fundingRate}</div>
          <div className="text-[10px] text-slate-500">{t.leverageIntent}</div>
        </div>
        <SmallChart type={funding.type} trend={funding.trend} />
      </div>

      {/* ETF Flow */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-md flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase mb-1">
            <ArrowLeftRight className="w-3 h-3" /> {t.etfNet}
          </div>
          <div className={`text-lg font-bold ${flow.color}`}>{indicators.etfFlow}</div>
          <div className="text-[10px] text-slate-500">{t.instFund}</div>
        </div>
        <SmallChart type={flow.type} trend={flow.trend} />
      </div>

      {/* Open Interest */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-md flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase mb-1">
            <Layers className="w-3 h-3" /> {t.openInt}
          </div>
          <div className={`text-lg font-bold ${oiColor}`}>{indicators.openInterest}</div>
          <div className="text-[10px] text-slate-500">{t.activeTotal}</div>
        </div>
        <SmallChart type="neutral" trend="flat" />
      </div>

      {/* Fear Trend */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-md flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase mb-1">
            <Gauge className="w-3 h-3" /> {t.sentimentT}
          </div>
          <div className={`text-lg font-bold ${fear.color}`}>
            {indicators.fearGreedTrend === 'Rising' ? t.rising : indicators.fearGreedTrend === 'Falling' ? t.falling : t.stabilizing}
          </div>
          <div className="text-[10px] text-slate-500">{t.change7d}</div>
        </div>
        <SmallChart type={fear.type} trend={fear.trend} />
      </div>

    </div>
  );
};
