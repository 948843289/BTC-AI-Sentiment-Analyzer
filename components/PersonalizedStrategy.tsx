
import React, { useState } from 'react';
import { Send, ShieldCheck, AlertOctagon, TrendingUp, Fish, UserCircle } from 'lucide-react';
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

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeUserStrategy(input, currentContext, lang);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Helper to determine styling based on numeric score rather than string matching
  // which ensures compatibility with localized responses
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
    <div className="bg-slate-800 rounded-xl border border-indigo-500/30 shadow-lg overflow-hidden flex flex-col md:flex-row mt-6">
      {/* Left / Top: Input Section */}
      <div className="p-6 md:w-1/3 bg-slate-900/50 border-b md:border-b-0 md:border-r border-slate-700">
        <div className="flex items-center gap-2 mb-4">
           <UserCircle className="w-6 h-6 text-indigo-400" />
           <h3 className="text-lg font-bold text-slate-100">{t.personalizedTitle}</h3>
        </div>
        <p className="text-sm text-slate-400 mb-4">
          {t.personalizedDesc}
        </p>
        
        <div className="relative">
          <textarea
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors resize-none h-32"
            placeholder={t.inputPlaceholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAnalyze();
                }
            }}
          />
          <button
            onClick={handleAnalyze}
            disabled={loading || !input.trim()}
            className={`absolute bottom-3 right-3 p-2 rounded-lg transition-all ${
                loading || !input.trim() 
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
            }`}
          >
            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Right / Bottom: Result Section */}
      <div className="flex-1 p-6 relative">
        {!result && !loading && (
             <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3 opacity-50">
                <ShieldCheck className="w-12 h-12" />
                <p>{t.waitStrategy}</p>
             </div>
        )}

        {loading && (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
                <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-indigo-500 rounded-full animate-bounce delay-0"></div>
                    <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce delay-150"></div>
                    <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce delay-300"></div>
                </div>
                <p className="text-sm text-slate-400 animate-pulse">{t.analyzingStrategy}</p>
            </div>
        )}

        {result && !loading && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Risk Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${getRiskStyle(result.riskAssessment.score).bg} ${getRiskStyle(result.riskAssessment.score).text} ${getRiskStyle(result.riskAssessment.score).border}`}>
                            {result.riskAssessment.level}
                        </div>
                        <span className="text-sm text-slate-400 font-mono">{t.riskScore}: {result.riskAssessment.score}/100</span>
                    </div>
                    {/* Visual Decor */}
                    {getRiskStyle(result.riskAssessment.score).icon}
                </div>

                <p className="text-slate-300 text-sm mb-5 leading-relaxed font-medium">
                    {result.riskAssessment.explanation}
                </p>

                <div className="grid md:grid-cols-2 gap-4 mb-5">
                    {/* Supporting Points */}
                    <div className="bg-green-900/10 border border-green-500/20 rounded-lg p-3">
                        <h4 className="text-xs font-bold text-green-400 uppercase mb-2 flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> {t.dataSupport}
                        </h4>
                        <ul className="space-y-1">
                            {result.dataSupport.map((pt, i) => (
                                <li key={i} className="text-xs text-slate-400 flex items-start gap-1.5">
                                    <span className="text-green-500 mt-0.5">•</span> {pt}
                                </li>
                            ))}
                        </ul>
                    </div>
                    {/* Contradicting Points */}
                    <div className="bg-red-900/10 border border-red-500/20 rounded-lg p-3">
                        <h4 className="text-xs font-bold text-red-400 uppercase mb-2 flex items-center gap-1">
                            <AlertOctagon className="w-3 h-3" /> {t.riskWarning}
                        </h4>
                        <ul className="space-y-1">
                             {result.dataContradiction.map((pt, i) => (
                                <li key={i} className="text-xs text-slate-400 flex items-start gap-1.5">
                                    <span className="text-red-500 mt-0.5">•</span> {pt}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Whale Context */}
                <div className="bg-indigo-500/10 p-3 rounded-lg border border-indigo-500/20 mb-4">
                    <div className="flex items-center gap-2 mb-1">
                        <Fish className="w-3 h-3 text-indigo-400" />
                        <span className="text-xs font-bold text-indigo-300 uppercase">{t.whaleView}</span>
                    </div>
                    <p className="text-xs text-indigo-100/80 leading-snug">{result.whaleContext}</p>
                </div>

                <div className="pt-3 border-t border-slate-700/50">
                    <span className="text-xs font-bold text-slate-500 uppercase mr-2">{t.finalAdvice}:</span>
                    <span className="text-sm text-slate-200">{result.finalVerdict}</span>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
