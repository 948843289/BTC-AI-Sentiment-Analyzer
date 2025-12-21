
import React from 'react';
import { Info } from 'lucide-react';
import { Language } from '../types';

interface SentimentGaugeProps {
  score: number;
  label: string;
  lang: Language;
}

export const SentimentGauge: React.FC<SentimentGaugeProps> = ({ score, label, lang }) => {
  // Calculate rotation: 0 = -90deg (left), 100 = 90deg (right)
  const rotation = (score / 100) * 180 - 90;

  let colorClass = 'text-gray-400';
  if (score < 25) colorClass = 'text-red-500';
  else if (score < 45) colorClass = 'text-orange-500';
  else if (score < 55) colorClass = 'text-yellow-400';
  else if (score < 75) colorClass = 'text-lime-400';
  else colorClass = 'text-green-500';

  // Interpretation Text (Bilingual)
  let interpretation = "";
  if (lang === 'zh') {
    if (score < 20) interpretation = "极度恐慌！通常是市场底部区域，往往伴随着恐慌盘抛售，也是反向建仓的潜在机会。";
    else if (score < 40) interpretation = "市场情绪低迷，投资者普遍谨慎或悲观，注意观察止跌信号。";
    else if (score > 80) interpretation = "极度贪婪！FOMO 情绪高涨，追高风险极大，历史上常伴随阶段性回调。";
    else if (score > 60) interpretation = "市场情绪乐观，买盘活跃，处于上升趋势或顶部构建期。";
    else interpretation = "市场处于平衡状态，多空力量暂时势均力敌。";
  } else {
    if (score < 20) interpretation = "Extreme Fear! Often a sign that investors are too worried. Could be a buying opportunity.";
    else if (score < 40) interpretation = "Fear. Investors are cautious. Watch for signs of stabilization.";
    else if (score > 80) interpretation = "Extreme Greed! The market is due for a correction. High FOMO risk.";
    else if (score > 60) interpretation = "Greed. The market is optimistic, buying pressure is strong.";
    else interpretation = "Neutral. Bulls and bears are in equilibrium.";
  }

  return (
    <div className="flex flex-col items-center justify-between p-6 bg-slate-800 rounded-xl border border-slate-700 shadow-lg h-full">
      <div className="flex items-center gap-2 mb-2 w-full justify-center relative">
        <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider">AI Sentiment Score</h3>
      </div>
      
      <div className="relative w-48 h-24 overflow-hidden mb-2 mt-2">
        {/* Gauge Background */}
        <div className="absolute top-0 left-0 w-48 h-48 rounded-full border-[12px] border-slate-700 box-border"></div>
        
        {/* Gauge Gradient */}
        <div className="absolute top-0 left-0 w-48 h-48 rounded-full border-[12px] border-transparent border-t-red-500 border-r-green-500 rotate-[-45deg] opacity-20"></div>

        {/* Needle */}
        <div 
          className="absolute bottom-0 left-1/2 w-1 h-24 bg-white origin-bottom transition-transform duration-1000 ease-out z-10"
          style={{ transform: `translateX(-50%) rotate(${rotation}deg)` }}
        >
          <div className="w-4 h-4 bg-white rounded-full absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 shadow-md"></div>
        </div>
      </div>

      <div className="text-center">
        <div className={`text-4xl font-bold ${colorClass}`}>
            {score}
        </div>
        <div className={`text-lg font-medium ${colorClass} mb-3`}>
            {label}
        </div>
      </div>

      {/* Explanation Box */}
      <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 flex gap-2 items-start w-full">
        <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-slate-400 leading-snug text-left">
            {interpretation}
        </p>
      </div>
    </div>
  );
};
