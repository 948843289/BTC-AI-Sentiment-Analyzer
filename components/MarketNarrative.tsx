
import React from 'react';
import { Newspaper, MessageSquareQuote, ListChecks, ShieldCheck, Link as LinkIcon, Users, UserCheck, Info } from 'lucide-react';
import { AnalysisResult, Language } from '../types';
import { translations } from '../translations';

interface MarketNarrativeProps {
  data: AnalysisResult;
  lang: Language;
}

export const MarketNarrative: React.FC<MarketNarrativeProps> = ({ data, lang }) => {
  const t = translations[lang];

  // 渲染带引用的文本，支持 [i] 格式
  const renderCitations = (text: string) => {
    if (!text) return null;
    // 匹配 [i] 或 [数字]
    const parts = text.split(/(\[i\]|\[\d+\])/g);
    return parts.map((part, i) => {
      if (part.match(/\[i\]|\[\d+\]/)) {
        return (
          <span key={i} className="inline-flex items-center justify-center w-5 h-5 text-[10px] bg-indigo-500/80 hover:bg-indigo-400 text-white rounded-md mx-1 cursor-help font-black shadow-sm transition-colors border border-indigo-400/50" title={t.evidenceChain}>
            i
          </span>
        );
      }
      return part;
    });
  };

  const commScore = data.onChainAnalysis.communityBuzzScore || 50;
  const whaleScore = data.onChainAnalysis.whaleAccumScore || 50;

  return (
    <div className="space-y-8 col-span-1 lg:col-span-2">
      <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 p-8 rounded-[2.5rem] border border-indigo-500/30 shadow-2xl relative overflow-hidden group">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-indigo-500/20 transition-all duration-1000"></div>

        <div className="flex items-center gap-3 mb-8 relative z-10">
            <div className="p-3 bg-indigo-500/20 rounded-2xl border border-indigo-500/30 shadow-lg">
                <MessageSquareQuote className="w-8 h-8 text-indigo-400" />
            </div>
            <div>
                <h2 className="text-2xl font-black text-slate-100 tracking-tight">{t.narrativeTitle}</h2>
                <p className="text-[10px] text-indigo-400 uppercase font-black tracking-widest opacity-60">Strategic Market Interpretation</p>
            </div>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-md p-6 rounded-3xl border-l-8 border-indigo-500 mb-10 shadow-inner relative z-10">
            <p className="text-lg text-indigo-50/90 font-bold leading-relaxed">
                {renderCitations(data.marketNarrative)}
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
            <div className="space-y-6">
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                        <Newspaper className="w-4 h-4 text-indigo-400" /> {t.dailyReport}
                    </div>
                    <div className="text-slate-400 text-sm leading-relaxed text-justify font-medium">
                        {renderCitations(data.analysisSummary)}
                    </div>
                </div>

                {/* 社区 vs 巨鲸背离条 (Divergence Monitor) */}
                <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-700/50 space-y-6">
                    <div className="flex justify-between items-center">
                        <h4 className="text-[10px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-2">
                            <Users className="w-4 h-4 text-indigo-400" /> {t.communityVsWhale}
                        </h4>
                        {Math.abs(commScore - whaleScore) > 25 && (
                            <span className="flex items-center gap-1 text-[9px] font-black bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded uppercase border border-rose-500/30 animate-pulse">
                                {lang === 'zh' ? '发现背离信号' : 'Divergence Detected'}
                            </span>
                        )}
                    </div>
                    
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold">
                                <span className="text-slate-300 flex items-center gap-2"><Users className="w-3.5 h-3.5 text-indigo-400" /> {t.communityBuzz}</span>
                                <span className="text-indigo-400">{commScore}%</span>
                            </div>
                            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden shadow-inner border border-white/5">
                                <div className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 transition-all duration-1000" style={{ width: `${commScore}%` }}></div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold">
                                <span className="text-slate-300 flex items-center gap-2"><UserCheck className="w-3.5 h-3.5 text-emerald-400" /> {t.whaleAccum}</span>
                                <span className="text-emerald-400">{whaleScore}%</span>
                            </div>
                            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden shadow-inner border border-white/5">
                                <div className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-1000" style={{ width: `${whaleScore}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div>
                    <div className="flex items-center gap-2 mb-4 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                        <ListChecks className="w-4 h-4 text-indigo-400" /> {t.structureCheck}
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                        {[
                            { label: t.trendDef, val: data.predictedTrendLabel, color: data.predictedTrend === 'Bullish' ? 'text-green-400' : data.predictedTrend === 'Bearish' ? 'text-red-400' : 'text-yellow-400' },
                            { label: t.mainSupport, val: data.tradingSetup.supportPrice, color: 'text-slate-200 font-mono' },
                            { label: t.mainResist, val: data.tradingSetup.resistancePrice, color: 'text-slate-200 font-mono' },
                            { label: t.marketState, val: data.marketSentimentScore > 60 ? t.bullControl : data.marketSentimentScore < 40 ? t.bearControl : t.mixedState, color: 'text-indigo-400' }
                        ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between text-xs p-4 rounded-2xl bg-slate-900/40 border border-slate-700/50 hover:bg-slate-900/60 transition-colors">
                                <span className="text-slate-500 font-bold uppercase tracking-tighter">{item.label}</span>
                                <span className={`font-black ${item.color}`}>{item.val}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 证据链锚定列表 */}
                {data.evidenceChain && data.evidenceChain.length > 0 && (
                    <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-700/50">
                        <h4 className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-indigo-400" /> {t.evidenceChain}
                        </h4>
                        <div className="space-y-3">
                            {data.evidenceChain.map((ev, i) => (
                                <div key={i} className="flex gap-2 items-start text-[11px] group">
                                    <div className="mt-1 flex items-center justify-center w-4 h-4 rounded-full bg-slate-800 text-indigo-400 font-black border border-slate-700 group-hover:bg-indigo-600 group-hover:text-white transition-colors">i</div>
                                    <div className="flex-1 space-y-1">
                                        <p className="text-slate-300 font-medium leading-snug">{ev.point}</p>
                                        <div className="flex items-center gap-1.5 text-slate-500 font-black uppercase text-[9px] tracking-widest">
                                            {ev.source} {ev.url && <LinkIcon className="w-2.5 h-2.5" />}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};
