
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { ShieldAlert, AlertTriangle, Info } from 'lucide-react';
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
  let levelBorder = 'border-yellow-500/30';
  
  if (data.riskLevel === 'Low') { 
      levelColor = 'text-green-400'; levelBg = 'bg-green-500/10'; levelBorder = 'border-green-500/30';
  } else if (data.riskLevel === 'High') { 
      levelColor = 'text-orange-400'; levelBg = 'bg-orange-500/10'; levelBorder = 'border-orange-500/30';
  } else if (data.riskLevel === 'Extreme') { 
      levelColor = 'text-red-500'; levelBg = 'bg-red-500/10'; levelBorder = 'border-red-500/30';
  }

  // 获取主要风险因子
  const topRisks = Object.entries({
    [t.volRisk]: data.volatilityRisk,
    [t.sentRisk]: data.sentimentRisk,
    [t.chainRisk]: data.onChainRisk,
    [t.macRisk]: data.macroRisk,
    [t.levRisk]: data.leverageRisk
  }).sort((a, b) => b[1] - a[1]).slice(0, 2);

  return (
    <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-2xl flex flex-col h-full relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <ShieldAlert className="w-24 h-24" />
      </div>

      <div className="flex items-center justify-between mb-6 border-b border-slate-700/50 pb-4 relative z-10">
        <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${levelBg} ${levelBorder} border`}>
                <ShieldAlert className={`w-5 h-5 ${levelColor}`} />
            </div>
            <h3 className="font-black text-slate-100 uppercase tracking-widest text-sm">{t.radarTitle}</h3>
        </div>
        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${levelBg} ${levelColor} border ${levelBorder} shadow-lg`}>
            {data.riskLevel}
        </div>
      </div>

      <div className="flex-1 min-h-[240px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
            <PolarGrid stroke="#334155" strokeWidth={1} />
            <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} 
            />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Risk Score"
              dataKey="A"
              stroke={data.overallScore > 70 ? '#ef4444' : '#6366f1'}
              strokeWidth={3}
              fill={data.overallScore > 70 ? '#ef4444' : '#6366f1'}
              fillOpacity={0.3}
              animationBegin={500}
              animationDuration={1500}
            />
          </RadarChart>
        </ResponsiveContainer>
        
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none bg-slate-800/80 backdrop-blur-sm p-2 rounded-full border border-slate-700 w-16 h-16 flex flex-col items-center justify-center shadow-inner">
            <div className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">{t.overallScore}</div>
            <div className={`text-lg font-black ${levelColor}`}>{data.overallScore}</div>
        </div>
      </div>

      {/* 风险归因区 */}
      <div className="mt-6 space-y-4 relative z-10">
        <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-700/50">
            <h4 className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-indigo-400" /> {t.riskAttribution}
            </h4>
            <div className="space-y-3">
                {topRisks.map(([name, score], i) => (
                    <div key={i} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                            <span className="text-slate-300 font-bold">{name}</span>
                            <span className={`font-mono font-bold ${score > 70 ? 'text-red-400' : 'text-slate-400'}`}>{score}%</span>
                        </div>
                        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-1000 ${score > 70 ? 'bg-red-500' : 'bg-indigo-500'}`} style={{ width: `${score}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
            {data.riskAttribution && (
                <p className="text-[11px] text-slate-400 mt-4 leading-relaxed italic border-t border-slate-700 pt-3">
                    "{data.riskAttribution}"
                </p>
            )}
        </div>
      </div>
    </div>
  );
};
