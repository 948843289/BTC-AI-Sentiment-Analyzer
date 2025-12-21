import React from 'react';
import { TrendingUp, TrendingDown, Minus, ArrowUpRight } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface PredictionWidgetProps {
  trend: 'Bullish' | 'Bearish' | 'Neutral';
  label: string;
  lang: Language;
}

export const PredictionWidget: React.FC<PredictionWidgetProps> = ({ trend, label, lang }) => {
  const t = translations[lang];
  let colorClass = '';
  let bgColorClass = '';
  let Icon = Minus;

  switch (trend) {
    case 'Bullish':
      colorClass = 'text-green-400';
      bgColorClass = 'bg-green-500/10 border-green-500/30';
      Icon = TrendingUp;
      break;
    case 'Bearish':
      colorClass = 'text-red-400';
      bgColorClass = 'bg-red-500/10 border-red-500/30';
      Icon = TrendingDown;
      break;
    case 'Neutral':
    default:
      colorClass = 'text-yellow-400';
      bgColorClass = 'bg-yellow-500/10 border-yellow-500/30';
      Icon = ArrowUpRight; 
      break;
  }

  return (
    <div className={`flex flex-col justify-between p-6 rounded-xl border shadow-lg ${bgColorClass} h-full`}>
      <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2 flex items-center gap-2">
        {t.aiTrendPred}
      </h3>
      
      <div className="flex items-center gap-4 mt-2">
        <div className={`p-3 rounded-full ${colorClass} bg-slate-900/50 ring-1 ring-inset ring-white/5`}>
           <Icon className="w-8 h-8" />
        </div>
        <div>
          <div className={`text-2xl font-bold ${colorClass} tracking-wide`}>
            {label}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {t.basedOnModel}
          </div>
        </div>
      </div>
    </div>
  );
};
