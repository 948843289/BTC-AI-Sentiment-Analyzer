import React from 'react';
import { BrainCircuit, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AnalysisResult, Language } from '../types';
import { translations } from '../translations';

interface AnalysisPanelProps {
  data: AnalysisResult;
  lang: Language;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ data, lang }) => {
  const t = translations[lang];

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg col-span-1 lg:col-span-2">
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-700">
        <BrainCircuit className="w-6 h-6 text-purple-400" />
        <h2 className="text-xl font-bold text-white">{t.deepAnalysis}</h2>
      </div>

      <p className="text-slate-300 leading-relaxed mb-6 text-justify">
        {data.analysisSummary}
      </p>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-900/50 p-4 rounded-lg border border-green-500/20">
          <h4 className="text-green-400 font-semibold mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {t.bullishFactors}
          </h4>
          <ul className="space-y-2">
            {data.bullishFactors.map((factor, idx) => (
              <li key={idx} className="text-slate-400 text-sm flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></span>
                {factor}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-900/50 p-4 rounded-lg border border-red-500/20">
          <h4 className="text-red-400 font-semibold mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> {t.bearishFactors}
          </h4>
          <ul className="space-y-2">
            {data.bearishFactors.map((factor, idx) => (
              <li key={idx} className="text-slate-400 text-sm flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5 flex-shrink-0"></span>
                {factor}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
