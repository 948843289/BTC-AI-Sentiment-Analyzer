import React from 'react';
import { Newspaper, MessageSquareQuote, CheckSquare, ListChecks } from 'lucide-react';
import { AnalysisResult, Language } from '../types';
import { translations } from '../translations';

interface MarketNarrativeProps {
  data: AnalysisResult;
  lang: Language;
}

export const MarketNarrative: React.FC<MarketNarrativeProps> = ({ data, lang }) => {
  const t = translations[lang];

  return (
    <div className="bg-gradient-to-br from-indigo-900/40 to-slate-800 p-6 rounded-xl border border-indigo-500/30 shadow-lg col-span-1 lg:col-span-2 relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex items-center gap-2 mb-4">
        <MessageSquareQuote className="w-6 h-6 text-indigo-400" />
        <h2 className="text-xl font-bold text-slate-100">{t.narrativeTitle}</h2>
      </div>

      <div className="bg-slate-900/60 p-4 rounded-lg border-l-4 border-indigo-500 mb-6 backdrop-blur-sm">
        <p className="text-lg text-indigo-100 font-medium leading-relaxed italic">
          "{data.marketNarrative}"
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
          <div>
              <div className="flex items-center gap-2 mb-3 text-slate-400 text-sm font-bold uppercase tracking-wider">
                  <Newspaper className="w-4 h-4" /> {t.dailyReport}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed text-justify">
                  {data.analysisSummary}
              </p>
          </div>

          <div>
              <div className="flex items-center gap-2 mb-3 text-slate-400 text-sm font-bold uppercase tracking-wider">
                  <ListChecks className="w-4 h-4" /> {t.structureCheck}
              </div>
              <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm p-2 rounded bg-slate-900/40">
                      <span className="text-slate-400">{t.trendDef}</span>
                      <span className={`font-semibold ${data.predictedTrend === 'Bullish' ? 'text-green-400' : data.predictedTrend === 'Bearish' ? 'text-red-400' : 'text-yellow-400'}`}>
                          {data.predictedTrendLabel}
                      </span>
                  </div>
                  <div className="flex items-center justify-between text-sm p-2 rounded bg-slate-900/40">
                      <span className="text-slate-400">{t.mainSupport}</span>
                      <span className="font-mono text-slate-200">{data.tradingSetup.supportPrice}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm p-2 rounded bg-slate-900/40">
                      <span className="text-slate-400">{t.mainResist}</span>
                      <span className="font-mono text-slate-200">{data.tradingSetup.resistancePrice}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm p-2 rounded bg-slate-900/40">
                      <span className="text-slate-400">{t.marketState}</span>
                      <div className="flex gap-1">
                        {data.marketSentimentScore > 60 ? <span className="text-xs bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded">{t.bullControl}</span> : 
                         data.marketSentimentScore < 40 ? <span className="text-xs bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded">{t.bearControl}</span> : 
                         <span className="text-xs bg-yellow-500/20 text-yellow-400 px-1.5 py-0.5 rounded">{t.mixedState}</span>}
                      </div>
                  </div>
              </div>
          </div>
      </div>
    </div>
  );
};
