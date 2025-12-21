
import React from 'react';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface PriceCardProps {
  price: string;
  change: string;
  symbol: string;
  lang: Language;
}

export const PriceCard: React.FC<PriceCardProps> = ({ price, change, symbol, lang }) => {
  const t = translations[lang];
  const isPositive = change.includes('+');
  
  // 保持高精度：如果价格已经包含符号，则处理它，但不改变它的内容
  const displayPrice = price.startsWith('$') ? price.slice(1) : price;

  return (
    <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-xl flex flex-col justify-between h-full hover:border-indigo-500/30 transition-colors">
      <h3 className="text-slate-500 text-xs font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
        <DollarSign className="w-4 h-4 text-orange-500" />
        {symbol.toUpperCase()} {t.priceCardTitle}
      </h3>
      <div className="flex flex-col gap-2">
        <div className="text-4xl font-black text-white tracking-tighter break-all">
          ${displayPrice}
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl w-fit text-sm font-black shadow-inner ${isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
          {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          {change}
        </div>
      </div>
      <div className="mt-6 flex items-center gap-2">
        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{t.aiGroundingData}</p>
      </div>
    </div>
  );
};
