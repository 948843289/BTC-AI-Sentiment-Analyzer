
import React from 'react';
import { Target, TrendingUp, TrendingDown, Clock, ShieldCheck, AlertCircle, CheckCircle2, MoreHorizontal } from 'lucide-react';
import { TradingSetup, Language } from '../types';
import { translations } from '../translations';

interface TradingSignalCardProps {
  setup: TradingSetup;
  lang: Language;
}

export const TradingSignalCard: React.FC<TradingSignalCardProps> = ({ setup, lang }) => {
  const t = translations[lang];

  // Determine Styles based on Signal Type
  let themeColor = 'text-yellow-400';
  let themeBg = 'bg-yellow-500/10';
  let themeBorder = 'border-yellow-500/30';
  let Icon = MoreHorizontal;
  let actionText = t.waitAction;

  if (setup.signalType === 'Long') {
    themeColor = 'text-green-400';
    themeBg = 'bg-green-500/10';
    themeBorder = 'border-green-500/30';
    Icon = TrendingUp;
    actionText = t.longAction;
  } else if (setup.signalType === 'Short') {
    themeColor = 'text-red-400';
    themeBg = 'bg-red-500/10';
    themeBorder = 'border-red-500/30';
    Icon = TrendingDown;
    actionText = t.shortAction;
  }

  // Calculate Confidence Width
  const confidencePercent = setup.confidenceScore || 50;
  
  return (
    <div className={`rounded-xl border shadow-lg overflow-hidden flex flex-col h-full bg-slate-800 ${themeBorder}`}>
      
      {/* HEADER: Signal Direction & Timeframe */}
      <div className={`p-4 flex justify-between items-center border-b ${themeBorder} ${themeBg}`}>
        <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-slate-900 shadow-sm ${themeColor}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t.actionBadge}</div>
                <div className={`text-xl font-black tracking-tight ${themeColor}`}>{actionText}</div>
            </div>
        </div>
        <div className="flex flex-col items-end">
            <div className="flex items-center gap-1 text-slate-400 text-xs font-medium bg-slate-900/50 px-2 py-1 rounded border border-slate-700">
                <Clock className="w-3 h-3" />
                <span>{setup.timeframe === 'Scalp' ? t.scalp : setup.timeframe === 'Swing' ? t.swing : t.intraday}</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-1 font-mono">R/R: {setup.riskRewardRatio}</div>
        </div>
      </div>

      <div className="p-5 flex flex-col gap-6 flex-1">
        
        {/* ENTRY ZONE (Highlighted) */}
        <div className="relative">
            <div className="absolute -left-5 top-1/2 -translate-y-1/2 w-1 h-12 bg-indigo-500 rounded-r"></div>
            <div className="text-xs text-indigo-400 font-bold uppercase mb-1 flex items-center gap-1">
                <Target className="w-3 h-3" /> {t.entryZone}
            </div>
            <div className="text-2xl font-mono font-bold text-white tracking-wide">
                {setup.entryZone}
            </div>
        </div>

        {/* TARGETS & STOP LOSS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Targets */}
            <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                <div className="text-[10px] text-green-400 font-bold uppercase mb-2 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> {t.targets}
                </div>
                <div className="space-y-1">
                    {setup.targets.map((target, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 text-xs">TP {idx + 1}</span>
                            <span className="font-mono text-green-300 font-bold">{target}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Stop Loss */}
            <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                <div className="text-[10px] text-red-400 font-bold uppercase mb-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {t.invalidation}
                </div>
                <div className="flex justify-between items-center mb-1">
                    <span className="text-slate-500 text-xs">SL</span>
                    <span className="font-mono text-red-300 font-bold">{setup.stopLoss}</span>
                </div>
                <div className="text-[10px] text-slate-500 leading-tight italic mt-2 pt-2 border-t border-slate-700/50">
                    "{setup.invalidation}"
                </div>
            </div>
        </div>

        {/* CONFLUENCE FACTORS */}
        <div className="bg-slate-900/30 p-3 rounded-lg">
            <div className="text-[10px] text-slate-400 font-bold uppercase mb-2">
                {t.confluence}
            </div>
            <div className="space-y-1.5">
                {setup.confluenceFactors.map((factor, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 mt-0.5 flex-shrink-0" />
                        <span className="text-xs text-slate-300">{factor}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* CONFIDENCE METER */}
        <div className="mt-auto pt-2">
            <div className="flex justify-between items-end mb-1">
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase">
                    <ShieldCheck className="w-3 h-3" /> {t.confidence}
                </div>
                <span className={`text-sm font-bold ${confidencePercent > 70 ? 'text-green-400' : 'text-yellow-400'}`}>
                    {confidencePercent}%
                </span>
            </div>
            <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div 
                    className={`h-full rounded-full transition-all duration-1000 ${confidencePercent > 70 ? 'bg-green-500' : 'bg-yellow-500'}`} 
                    style={{ width: `${confidencePercent}%` }}
                ></div>
            </div>
        </div>

      </div>
    </div>
  );
};
