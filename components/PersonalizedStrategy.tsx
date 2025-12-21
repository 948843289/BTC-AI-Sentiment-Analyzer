
import React, { useState } from 'react';
import { Send, ShieldCheck, AlertOctagon, TrendingUp, Fish, MessageSquare, Bot } from 'lucide-react';
import { AnalysisResult, PersonalizedAnalysisResponse, Language } from '../types';
import { analyzeUserStrategy } from '../services/geminiService';
import { translations } from '../translations';

interface PersonalizedStrategyProps {
  currentContext: AnalysisResult;
  lang: Language;
}

export const PersonalizedStrategy: React.FC<PersonalizedStrategyProps> = ({ currentContext, lang }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PersonalizedAnalysisResponse | null>(null);
  const t = translations[lang];

  const presets = [
    t.scenarioBroken,
    t.scenarioAth, // 已修复 typo
    t.scenarioEtf
  ];

  const handleAnalyze = async (query?: string) => {
    const finalQuery = query || input;
    if (!finalQuery.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeUserStrategy(finalQuery, currentContext, lang);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePresetClick = (p: string) => {
      setInput(p);
      handleAnalyze(p);
  };

  const getRiskStyle = (score: number) => {
      if (score >= 70) {
          return {
              bg: 'bg-red-500/20',
              text: 'text-red-400',
              border: 'border-red-500/50',
              icon: <AlertOctagon className="w-5 h-5 text-red-400" />
          };
      } else if (score >= 40) {
          return {
              bg: 'bg-yellow-500/20',
              text: 'text-yellow-400',
              border: 'border-yellow-500/50',
              icon: <ShieldCheck className="w-5 h-5 text-yellow-400" />
          };
      } else {
          return {
              bg: 'bg-green-500/20',
              text: 'text-green-400',
              border: 'border-green-500/50',
              icon: <ShieldCheck className="w-5 h-5 text-green-400" />
          };
      }
  };

  return (
    <div className="bg-slate-800 rounded-[2rem] border border-indigo-500/30 shadow-2xl overflow-hidden flex flex-col lg:flex-row mt-10">
      {/* 输入区域 */}
      <div className="p-8 lg:w-2/5 bg-slate-900/50 border-b lg:border-b-0 lg:border-r border-slate-700">
        <div className="flex items-center gap-3 mb-6">
           <div className="p-2 bg-indigo-500/10 rounded-xl">
               <MessageSquare className="w-6 h-6 text-indigo-400" />
           </div>
           <h3 className="text-xl font-black text-slate-100">{t.personalizedTitle}</h3>
        </div>
        
        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
          {t.personalizedDesc}
        </p>

        <div className="mb-6 space-y-3">
            <h4 className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{t.presetScenarios}</h4>
            <div className="flex flex-wrap gap-2">
                {presets.map((p, idx) => (
                    <button 
                        key={idx} 
                        onClick={() => handlePresetClick(p)}
                        className="text-[11px] px-3 py-1.5 bg-slate-800 hover:bg-indigo-600 rounded-lg border border-slate-700 transition-all text-slate-400 hover:text-white font-medium shadow-sm"
                    >
                        {p}
                    </button>
                ))}
            </div>
        </div>
        
        <div className="relative">
          <textarea
            className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl p-4 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-all resize-none h-40 shadow-inner"
            placeholder={t.inputPlaceholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            onClick={() => handleAnalyze()}
            disabled={loading || !input.trim()}
            className={`absolute bottom-4 right-4 p-3 rounded-xl transition-all ${
                loading || !input.trim() 
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-500/30 active:scale-95'
            }`}
          >
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Send className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* 结果区域 */}
      <div className="flex-1 p-8 bg-slate-800 relative">
        {!result && !loading && (
             <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4 opacity-40">
                <ShieldCheck className="w-16 h-16" />
                <p className="font-black uppercase tracking-widest text-xs">{t.waitStrategy}</p>
             </div>
        )}

        {loading && (
            <div className="h-full flex flex-col items-center justify-center space-y-6">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                    <Bot className="absolute inset-0 m-auto w-6 h-6 text-indigo-400 animate-pulse" />
                </div>
                <p className="text-sm font-bold text-slate-400 animate-pulse uppercase tracking-[0.2em]">{t.analyzingStrategy}</p>
            </div>
        )}

        {result && !loading && (
            <div className="animate-in fade-in zoom-in duration-500 space-y-6">
                <div className="flex items-center justify-between bg-slate-900/40 p-5 rounded-2xl border border-slate-700/50">
                    <div className="space-y-1">
                        <div className={`text-[10px] font-black uppercase tracking-widest ${getRiskStyle(result.riskAssessment.score).text}`}>
                            {result.riskAssessment.level}
                        </div>
                        <div className="text-2xl font-black text-white">{t.riskScore}: {result.riskAssessment.score}/100</div>
                    </div>
                    {getRiskStyle(result.riskAssessment.score).icon}
                </div>

                <div className="bg-indigo-500/5 p-5 rounded-2xl border border-indigo-500/10 italic text-slate-300 leading-relaxed font-medium">
                    "{result.riskAssessment.explanation}"
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-green-400 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" /> {t.dataSupport}
                        </h4>
                        <div className="space-y-3">
                            {result.dataSupport.map((pt, i) => (
                                <div key={i} className="flex gap-3 items-start bg-slate-900/30 p-3 rounded-xl border border-green-500/10">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 shrink-0"></div>
                                    <span className="text-xs text-slate-400 leading-snug">{pt}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
                            <AlertOctagon className="w-4 h-4" /> {t.riskWarning}
                        </h4>
                        <div className="space-y-3">
                            {result.dataContradiction.map((pt, i) => (
                                <div key={i} className="flex gap-3 items-start bg-slate-900/30 p-3 rounded-xl border border-red-500/10">
                                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5 shrink-0"></div>
                                    <span className="text-xs text-slate-400 leading-snug">{pt}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 pt-6 border-t border-slate-700/50">
                    <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-700/50">
                        <div className="flex items-center gap-2 mb-2">
                            <Fish className="w-3.5 h-3.5 text-indigo-400" />
                            <span className="text-[10px] font-black text-slate-500 uppercase">{t.whaleView}</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{result.whaleContext}</p>
                    </div>
                    <div className="bg-indigo-600/10 p-4 rounded-2xl border border-indigo-500/20">
                        <div className="flex items-center gap-2 mb-2">
                            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                            <span className="text-[10px] font-black text-indigo-400 uppercase">{t.finalAdvice}</span>
                        </div>
                        <p className="text-xs text-indigo-100/90 font-bold leading-relaxed italic">"{result.finalVerdict}"</p>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
