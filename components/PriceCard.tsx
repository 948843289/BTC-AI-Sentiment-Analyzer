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
  const cleanPrice = price.replace(/[^0-9.,]/g, '');

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg flex flex-col justify-between">
      <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2 flex items-center gap-2">
        <DollarSign className="w-4 h-4 text-orange-500" />
        {symbol.toUpperCase()} {t.priceCardTitle}
      </h3>
      <div className="flex items-end gap-4">
        <span className="text-4xl font-bold text-white tracking-tight">${cleanPrice}</span>
        <div className={`flex items-center gap-1 px-2 py-1 rounded text-sm font-medium ${isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
          {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          {change}
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-4">{t.aiGroundingData}</p>
    </div>
  );
};
