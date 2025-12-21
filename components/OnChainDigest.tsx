
import React from 'react';
import { Waves, ArrowRight, Wallet, ExternalLink, Search } from 'lucide-react';
import { OnChainEvent, Language } from '../types';
import { translations } from '../translations';

interface OnChainDigestProps {
  events: OnChainEvent[];
  lang: Language;
  symbol?: string;
}

export const OnChainDigest: React.FC<OnChainDigestProps> = ({ events, lang, symbol = 'Crypto' }) => {
  const t = translations[lang];
  if (!events || events.length === 0) return null;

  const getSmartUrl = (item: OnChainEvent) => {
    // If a valid URL exists, use it
    if (item.url && (item.url.startsWith('http') || item.url.startsWith('https'))) {
        return { href: item.url, isSearch: false };
    }
    // Otherwise, generate a specific search query
    const query = `${symbol} whale alert ${item.event}`;
    return {
        href: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        isSearch: true
    };
  };

  return (
    <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-700/50 pb-3">
        <Waves className="w-5 h-5 text-sky-400" />
        <h3 className="font-bold text-slate-100">{t.digestTitle}</h3>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar max-h-[300px]">
        {events.map((item, idx) => {
          const isBearish = item.impact === 'Bearish';
          const isBullish = item.impact === 'Bullish';
          const iconColor = isBearish ? 'text-red-400' : isBullish ? 'text-green-400' : 'text-slate-400';
          const { href, isSearch } = getSmartUrl(item);

          return (
            <div key={idx} className="relative pl-4 border-l border-slate-700">
              <div className={`absolute -left-1.5 top-1 w-3 h-3 rounded-full border-2 border-slate-800 ${isBullish ? 'bg-green-500' : isBearish ? 'bg-red-500' : 'bg-slate-500'}`}></div>
              
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-700/50">{item.time}</span>
                
                <div className="flex items-center gap-2">
                    <a 
                        href={href} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded transition-colors border border-indigo-500/20" 
                        title={isSearch ? "Search this event" : "Direct Source"}
                    >
                        {isSearch ? <Search className="w-3 h-3" /> : <ExternalLink className="w-3 h-3" />}
                        <span>{t.source}</span>
                    </a>
                    <span className={`text-[10px] font-bold uppercase ${iconColor} border border-current px-1 rounded-sm opacity-80`}>{item.impact}</span>
                </div>
              </div>

              <h4 className="text-slate-200 text-sm font-medium mb-1 flex items-center gap-1.5">
                 {item.event}
              </h4>
              
              <p className="text-xs text-slate-400 bg-slate-900/40 p-2 rounded leading-snug">
                <span className="text-indigo-400 font-semibold mr-1">{t.aiInterpret}</span>
                {item.interpretation}
              </p>
            </div>
          );
        })}
      </div>
      
      <div className="mt-4 pt-3 border-t border-slate-700/50 text-center">
        <p className="text-[10px] text-slate-500">
          {t.basedOnWhale}
        </p>
      </div>
    </div>
  );
};
