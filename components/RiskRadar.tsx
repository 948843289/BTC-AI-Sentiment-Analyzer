import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { ShieldAlert, AlertTriangle } from 'lucide-react';
import { RiskAssessment, Language } from '../types';
import { translations } from '../translations';

interface RiskRadarProps {
  data: RiskAssessment;
  lang: Language;
}

export const RiskRadar: React.FC<RiskRadarProps> = ({ data, lang }) => {
  const t = translations[lang];

  const chartData = [
    { subject: t.volRisk, A: data.volatilityRisk, fullMark: 100 },
    { subject: t.sentRisk, A: data.sentimentRisk, fullMark: 100 },
    { subject: t.chainRisk, A: data.onChainRisk, fullMark: 100 },
    { subject: t.macRisk, A: data.macroRisk, fullMark: 100 },
    { subject: t.levRisk, A: data.leverageRisk, fullMark: 100 },
  ];

  let levelColor = 'text-yellow-400';
  let levelBg = 'bg-yellow-500/20';
  if (data.riskLevel === 'Low') { levelColor = 'text-green-400'; levelBg = 'bg-green-500/20'; }
  else if (data.riskLevel === 'High') { levelColor = 'text-orange-400'; levelBg = 'bg-orange-500/20'; }
  else if (data.riskLevel === 'Extreme') { levelColor = 'text-red-500'; levelBg = 'bg-red-500/20'; }

  return (
    <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 border-b border-slate-700/50 pb-3">
        <div className="flex items-center gap-2">
            <ShieldAlert className={`w-5 h-5 ${levelColor}`} />
            <h3 className="font-bold text-slate-100">{t.radarTitle}</h3>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-bold ${levelBg} ${levelColor}`}>
            {data.riskLevel}
        </div>
      </div>

      <div className="flex-1 min-h-[220px] -ml-4 relative">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: '#94a3b8', fontSize: 10 }} 
            />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Risk Score"
              dataKey="A"
              stroke="#ef4444"
              strokeWidth={2}
              fill="#ef4444"
              fillOpacity={0.3}
            />
          </RadarChart>
        </ResponsiveContainer>
        
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none mt-2">
            <div className="text-[10px] text-slate-500">{t.overallScore}</div>
            <div className={`text-xl font-bold ${levelColor}`}>{data.overallScore}</div>
        </div>
      </div>

      <div className="mt-2 bg-slate-900/50 p-2 rounded border border-slate-700/50 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] text-slate-400 leading-tight">
            {t.riskDesc}
            <br/>
            {t.riskSource}
            <span className="text-slate-300 ml-1">
                {Object.entries(data)
                    .filter(([k, v]) => typeof v === 'number' && v > 60 && k !== 'overallScore')
                    .map(([k]) => {
                        if (k === 'volatilityRisk') return t.volRisk;
                        if (k === 'sentimentRisk') return t.sentRisk;
                        if (k === 'onChainRisk') return t.chainRisk;
                        if (k === 'macroRisk') return t.macRisk;
                        if (k === 'leverageRisk') return t.levRisk;
                        return '';
                    })
                    .filter(Boolean)
                    .join(', ') || t.noExtremeRisk}
            </span>
        </p>
      </div>
    </div>
  );
};
