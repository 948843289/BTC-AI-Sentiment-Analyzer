import React from 'react';
import { Fish, ArrowRightLeft, Database } from 'lucide-react';
import { OnChainAnalysis, Language } from '../types';
import { translations } from '../translations';

interface OnChainMonitorProps {
  data: OnChainAnalysis;
  lang: Language;
}

export const OnChainMonitor: React.FC<OnChainMonitorProps> = ({ data, lang }) => {
  const t = translations[lang];

  let whaleColor = 'text-slate-400';
  let whaleText = t.dormant;
  let whaleBg = 'bg-slate-700';
  let whaleImpact = t.dormantDesc;

  if (data.whaleBehavior === 'Accumulation') {
    whaleColor = 'text-emerald-400';
    whaleText = t.accum;
    whaleBg = 'bg-emerald-500/20';
    whaleImpact = t.accumDesc;
  } else if (data.whaleBehavior === 'Distribution') {
    whaleColor = 'text-rose-400';
    whaleText = t.distrib;
    whaleBg = 'bg-rose-500/20';
    whaleImpact = t.distribDesc;
  }

  let flowColor = 'text-slate-400';
  let flowText = t.balanceFlow;
  let flowImpact = t.balanceDesc;
  
  if (data.exchangeFlow === 'Outflow') {
    flowColor = 'text-emerald-400';
    flowText = t.outflowGood; 
    flowImpact = t.outflowDesc;
  } else if (data.exchangeFlow === 'Inflow') {
    flowColor = 'text-rose-400';
    flowText = t.inflowBad;
    flowImpact = t.inflowDesc;
  }

  return (
    <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg flex flex-col justify-between h-full">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-700/50 pb-3">
        <Database className="w-5 h-5 text-blue-400" />
        <h3 className="font-bold text-slate-100">{t.monitorTitle}</h3>
      </div>

      <div className="space-y-4">
        <div className="bg-slate-900/50 p-3 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${whaleBg}`}>
              <Fish className={`w-5 h-5 ${whaleColor}`} />
            </div>
            <div>
              <div className="text-[10px] text-slate-500 uppercase font-bold">{t.whaleBehavior}</div>
              <div className={`font-bold ${whaleColor}`}>{whaleText}</div>
            </div>
          </div>
          <p className="text-xs text-slate-400 pl-2 border-l-2 border-slate-700 ml-1 leading-snug">
            {whaleImpact}
          </p>
        </div>

        <div className="bg-slate-900/50 p-3 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
              <ArrowRightLeft className={`w-5 h-5 ${flowColor}`} />
            </div>
            <div>
              <div className="text-[10px] text-slate-500 uppercase font-bold">{t.exchangeNet}</div>
              <div className={`font-bold ${flowColor}`}>{flowText}</div>
            </div>
          </div>
          <p className="text-xs text-slate-400 pl-2 border-l-2 border-slate-700 ml-1 leading-snug">
            {flowImpact}
          </p>
        </div>

        <div className="bg-slate-700/30 p-3 rounded-lg border border-slate-700/50">
          <p className="text-xs text-slate-300 leading-relaxed">
            <span className="text-blue-400 font-bold mr-1">{t.aiOnChainAnalysis}</span>
            {data.summary}
          </p>
        </div>
      </div>
    </div>
  );
};
