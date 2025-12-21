import React from 'react';
import { Activity, BarChart3, Globe2 } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface SecondaryMetricsProps {
  volatility: number;
  buyingPressure: number;
  macro: number;
  lang: Language;
}

const MetricBar: React.FC<{ label: string; value: number; icon: React.ReactNode; color: string; leftLabel: string; rightLabel: string }> = ({ 
  label, value, icon, color, leftLabel, rightLabel 
}) => {
  return (
    <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700/50">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2 text-slate-300 font-medium text-sm">
          {icon}
          {label}
        </div>
        <span className={`text-lg font-bold ${color}`}>{value}/100</span>
      </div>
      
      <div className="w-full bg-slate-700 rounded-full h-2.5 mb-2">
        <div 
          className={`h-2.5 rounded-full transition-all duration-1000 ${color.replace('text-', 'bg-')}`} 
          style={{ width: `${value}%` }}
        ></div>
      </div>
      
      <div className="flex justify-between text-[10px] text-slate-500 uppercase font-semibold">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
};

export const SecondaryMetrics: React.FC<SecondaryMetricsProps> = ({ volatility, buyingPressure, macro, lang }) => {
  const t = translations[lang];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <MetricBar 
        label={t.volatilityLabel} 
        value={volatility} 
        icon={<Activity className="w-4 h-4 text-purple-400" />}
        color="text-purple-400"
        leftLabel={t.volatilityLeft}
        rightLabel={t.volatilityRight}
      />
      <MetricBar 
        label={t.buyingPressureLabel} 
        value={buyingPressure} 
        icon={<BarChart3 className="w-4 h-4 text-blue-400" />}
        color="text-blue-400"
        leftLabel={t.buyingPressureLeft}
        rightLabel={t.buyingPressureRight}
      />
      <MetricBar 
        label={t.macroLabel} 
        value={macro} 
        icon={<Globe2 className="w-4 h-4 text-emerald-400" />}
        color="text-emerald-400"
        leftLabel={t.macroLeft}
        rightLabel={t.macroRight}
      />
    </div>
  );
};
