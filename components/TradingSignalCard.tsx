
import React, { useState } from 'react';
import { Target, TrendingUp, TrendingDown, Clock, ShieldCheck, AlertCircle, CheckCircle2, MoreHorizontal, Calculator, DollarSign, BarChart2 } from 'lucide-react';
import { TradingSetup, Language } from '../types';
import { translations } from '../translations';

interface TradingSignalCardProps {
  setup: TradingSetup;
  lang: Language;
}

export const TradingSignalCard: React.FC<TradingSignalCardProps> = ({ setup, lang }) => {
  const t = translations[lang];
  const [capital, setCapital] = useState<string>('1000');

  let themeColor = 'text-yellow-400';
  let themeBg = 'bg-yellow-500/10';
  let themeBorder = 'border-yellow-500/30';
  let Icon = MoreHorizontal;
  let actionText = t.waitAction;

  if (setup.signalType === 'Long') {
    themeColor = 'text-green-400'; themeBg = 'bg-green-500/10'; themeBorder = 'border-green-500/30';
    Icon = TrendingUp; actionText = t.longAction;
  } else if (setup.signalType === 'Short') {
    themeColor = 'text-red-400'; themeBg = 'bg-red-500/10'; themeBorder = 'border-red-500/30';
    Icon = TrendingDown; actionText = t.shortAction;
  }

  // 计算仓位损益
  const parsePrice = (p: string) => parseFloat(p.replace(/[^0-9.]/g, ''));
  const entry = parsePrice(setup.entryZone);
  const sl = parsePrice(setup.stopLoss);
  const tpFinal = parsePrice(setup.targets[setup.targets.length - 1]);
  const capNum = parseFloat(capital) || 0;

  const lossPercent = Math.abs((entry - sl) / entry);
  const profitPercent = Math.abs((tpFinal - entry) / entry);
  
  const estLoss = capNum * lossPercent;
  const estProfit = capNum * profitPercent;

  // 高精度金额显示
  const formatCalcValue = (val: number) => {
    if (val === 0) return '0.00';
    if (val < 0.01) return val.toFixed(6);
    return val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const conf = setup.confidenceDecomposition || { tech: 75, macro: 60, onChain: 50, sentiment: 65 };

  return (
    <div className={`rounded-3xl border shadow-2xl overflow-hidden flex flex-col h-full bg-slate-800 ${themeBorder} transition-all hover:shadow-indigo-500/10`}>
      
      <div className={`p-6 flex justify-between items-center border-b ${themeBorder} ${themeBg}`}>
        <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl bg-slate-900 shadow-xl border border-white/5 ${themeColor}`}>
                <Icon className="w-8 h-8" />
            </div>
            <div>
                <div className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">{t.actionBadge}</div>
                <div className={`text-2xl font-black tracking-tight ${themeColor}`}>{actionText}</div>
            </div>
        </div>
        <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-1.5 text-slate-300 text-[10px] font-black uppercase bg-slate-900 px-3 py-1.5 rounded-full border border-slate-700 shadow-inner">
                <Clock className="w-3 h-3 text-indigo-400" />
                <span>{setup.timeframe === 'Scalp' ? t.scalp : setup.timeframe === 'Swing' ? t.swing : t.intraday}</span>
            </div>
            <div className="flex items-center gap-2 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                <BarChart2 className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] text-indigo-300 font-bold">R/R: {setup.riskRewardRatio}</span>
            </div>
        </div>
      </div>

      <div className="p-8 flex flex-col gap-8 flex-1">
        
        {/* ENTRY ZONE */}
        <div className="relative p-6 bg-slate-900/60 rounded-[1.5rem] border border-slate-700 shadow-inner group">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-12 bg-indigo-500 rounded-r-full shadow-lg shadow-indigo-500/50"></div>
            <div className="text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                <Target className="w-4 h-4" /> {t.entryZone}
            </div>
            <div className="text-4xl font-mono font-black text-white tracking-tighter group-hover:text-indigo-400 transition-colors">
                {setup.entryZone}
            </div>
        </div>

        {/* TARGETS & STOP LOSS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900/40 p-5 rounded-2xl border border-emerald-500/10">
                <div className="text-[10px] text-emerald-400 font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" /> {t.targets}
                </div>
                <div className="space-y-3">
                    {setup.targets.map((target, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm group">
                            <span className="text-slate-500 text-xs font-bold">TP {idx + 1}</span>
                            <span className="font-mono text-emerald-300 font-black group-hover:scale-110 transition-transform origin-right">{target}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-slate-900/40 p-5 rounded-2xl border border-rose-500/10 flex flex-col justify-between">
                <div>
                    <div className="text-[10px] text-rose-400 font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" /> {t.invalidation}
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-slate-500 text-xs font-bold uppercase">SL Ref</span>
                        <span className="font-mono text-rose-300 font-black">{setup.stopLoss}</span>
                    </div>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed italic mt-4 pt-4 border-t border-slate-700/50">
                    "{setup.invalidation}"
                </p>
            </div>
        </div>

        {/* POSITION CALCULATOR */}
        <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4 text-indigo-300">
                <Calculator className="w-4 h-4" />
                <h4 className="text-[10px] font-black uppercase tracking-widest">{t.posCalcTitle}</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative">
                    <input 
                        type="number" 
                        value={capital}
                        onChange={(e) => setCapital(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white font-mono text-sm focus:border-indigo-500 transition-all outline-none"
                    />
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                </div>
                <div className="flex flex-col justify-center gap-1.5">
                    <div className="flex justify-between text-[10px]">
                        <span className="text-slate-500 font-bold">{t.potentialLoss}</span>
                        <span className="text-rose-400 font-mono font-black">-${formatCalcValue(estLoss)}</span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                        <span className="text-slate-500 font-bold">{t.potentialProfit}</span>
                        <span className="text-emerald-400 font-mono font-black">+${formatCalcValue(estProfit)}</span>
                    </div>
                </div>
            </div>
        </div>

        {/* CONFIDENCE DECOMPOSITION */}
        <div className="space-y-4">
            <div className="flex justify-between items-end">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" /> {t.confidence}
                </div>
                <span className={`text-xl font-black ${setup.confidenceScore > 75 ? 'text-emerald-400' : 'text-indigo-400'}`}>
                    {setup.confidenceScore}%
                </span>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: t.confTech, val: conf.tech, color: 'bg-blue-500' },
                    { label: t.confMacro, val: conf.macro, color: 'bg-purple-500' },
                    { label: t.confOnChain, val: conf.onChain, color: 'bg-amber-500' },
                    { label: t.confSent, val: conf.sentiment, color: 'bg-emerald-500' }
                ].map((item, i) => (
                    <div key={i} className="space-y-1.5 bg-slate-900/40 p-2 rounded-xl border border-slate-700/50">
                        <div className="flex justify-between items-center text-[9px] font-black text-slate-500 uppercase">
                            <span>{item.label}</span>
                            <span>{item.val}%</span>
                        </div>
                        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div className={`h-full ${item.color} opacity-60`} style={{ width: `${item.val}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
};
