
import React, { useState } from 'react';
import { analyzeCryptoMarket } from './services/geminiService';
import { fetchMarketHistory } from './services/marketData';
import { AnalysisResult, LoadingState, MarketCandle, Language } from './types';
import { translations } from './translations';

import { PriceCard } from './components/PriceCard';
import { SentimentGauge } from './components/SentimentGauge';
import { AnalysisPanel } from './components/AnalysisPanel';
import { MockChart } from './components/MockChart';
import { SecondaryMetrics } from './components/SecondaryMetrics';
import { PredictionWidget } from './components/PredictionWidget';
import { IndicatorGrid } from './components/IndicatorGrid';
import { TechChart } from './components/TechChart';
import { TradingSignalCard } from './components/TradingSignalCard';
import { OnChainMonitor } from './components/OnChainMonitor';
import { RiskRadar } from './components/RiskRadar';
import { MarketNarrative } from './components/MarketNarrative';
import { OnChainDigest } from './components/OnChainDigest';
import { PersonalizedStrategy } from './components/PersonalizedStrategy';
import { RefreshCw, Newspaper, ExternalLink, Bot, Globe, Search, Link as LinkIcon, Quote, ArrowRight, Zap, ChevronLeft } from 'lucide-react';

const App: React.FC = () => {
  // Application Flow State
  const [hasStarted, setHasStarted] = useState(false);

  // Data States
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [marketHistory, setMarketHistory] = useState<MarketCandle[]>([]);
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);
  const [error, setError] = useState<string | null>(null);

  // User Selection States
  const [lang, setLang] = useState<Language>('zh'); 
  const [symbol, setSymbol] = useState<string>('BTC');
  const [searchInput, setSearchInput] = useState<string>('');

  const t = translations[lang] || translations['en'];

  const performAnalysis = async (targetSymbol: string, targetLang: Language) => {
    if (!targetSymbol) return;
    
    setStatus(LoadingState.LOADING);
    setError(null);
    setSymbol(targetSymbol.toUpperCase());
    setLang(targetLang);
    setHasStarted(true);

    try {
      const [aiResult, historyData] = await Promise.all([
        analyzeCryptoMarket(targetSymbol, targetLang),
        fetchMarketHistory(targetSymbol)
      ]);
      
      let finalResult = aiResult;
      if (historyData && historyData.length > 0) {
        const latestCandle = historyData[historyData.length - 1];
        const latestPrice = latestCandle.close;
        const prevPrice = historyData[0].close; 
        
        const changePercent = ((latestPrice - prevPrice) / prevPrice) * 100;
        const sign = changePercent >= 0 ? '+' : '';
        
        finalResult = {
            ...aiResult,
            currentPrice: `$${latestPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            priceChange24h: `${sign}${changePercent.toFixed(2)}%`
        };
      }
      
      setData(finalResult);
      setMarketHistory(historyData);
      setStatus(LoadingState.SUCCESS);
    } catch (err) {
      console.error(err);
      setError(targetLang === 'zh' ? "分析失败。请检查币种符号是否正确或稍后重试。" : "Analysis failed. Please check symbol or try again.");
      setStatus(LoadingState.ERROR);
    }
  };

  const handleLandingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performAnalysis(searchInput.trim() || 'BTC', lang);
  };

  const handleRefresh = () => {
    performAnalysis(symbol, lang);
  };

  const handleGoBack = () => {
    setHasStarted(false);
    setData(null);
    setStatus(LoadingState.IDLE);
  };

  const getSmartLink = (item: { url?: string; title?: string; source?: string; event?: string }) => {
    if (item.url && (item.url.startsWith('http://') || item.url.startsWith('https://'))) {
        return { href: item.url, isSearch: false };
    }
    const query = `${symbol} ${item.title || item.event || ''} ${item.source || ''}`.trim();
    return {
        href: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        isSearch: true
    };
  };

  // --- VIEW: LANDING PAGE ---
  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-slate-50 font-sans flex flex-col relative overflow-hidden selection:bg-indigo-500/30">
        {/* Background Gradients */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
          <div className="max-w-2xl w-full text-center space-y-10">
            
            <div className="flex justify-center mb-4">
              <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/40 transform -rotate-6 hover:rotate-0 transition-transform duration-500">
                <Bot className="w-12 h-12 text-white" />
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-slate-400 tracking-tighter">
                {t.appTitle}
              </h1>
              <p className="text-xl text-slate-400 font-medium max-w-lg mx-auto leading-relaxed">
                {t.heroSubtitle}
              </p>
            </div>

            <div className="bg-slate-800/40 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-slate-700/50 shadow-2xl mt-8">
              <form onSubmit={handleLandingSubmit} className="space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3 text-left">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">{t.enterSymbol}</label>
                        <div className="relative group">
                            <input 
                                type="text" 
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="BTC, ETH, SOL..."
                                className="w-full bg-slate-900/80 border border-slate-700 rounded-2xl py-4 pl-14 pr-4 text-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all uppercase placeholder:normal-case font-bold tracking-wider"
                                autoFocus
                            />
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 w-6 h-6 group-focus-within:text-indigo-400 transition-colors" />
                        </div>
                    </div>

                    <div className="space-y-3 text-left">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">{t.selectLang}</label>
                        <div className="relative group">
                            <select 
                                value={lang}
                                onChange={(e) => setLang(e.target.value as Language)}
                                className="w-full appearance-none bg-slate-900/80 border border-slate-700 text-slate-200 text-lg rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 block p-4 pl-14 cursor-pointer hover:border-slate-600 transition-all font-semibold"
                            >
                                <option value="zh">简体中文</option>
                                <option value="zh-TW">繁體中文</option>
                                <option value="en">English (US)</option>
                                <option value="ja">日本語</option>
                                <option value="ko">한국어</option>
                                <option value="es">Español</option>
                                <option value="ru">Русский</option>
                                <option value="fr">Français</option>
                                <option value="de">Deutsch</option>
                                <option value="pt">Português</option>
                                <option value="tr">Türkçe</option>
                                <option value="vi">Tiếng Việt</option>
                                <option value="id">Bahasa Indonesia</option>
                            </select>
                            <Globe className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 w-6 h-6 group-focus-within:text-indigo-400 transition-colors" />
                        </div>
                    </div>
                </div>

                <button 
                  type="submit" 
                  disabled={status === LoadingState.LOADING}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 text-xl group active:scale-[0.98]"
                >
                  <Zap className={`w-6 h-6 ${status === LoadingState.LOADING ? 'animate-pulse' : 'fill-current'}`} />
                  {t.startAnalysis}
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </button>
              </form>
            </div>
            
            <div className="text-sm text-slate-500 font-bold uppercase tracking-widest opacity-60">
                {t.poweredBy}
            </div>

          </div>
        </div>
      </div>
    );
  }

  // --- VIEW: DASHBOARD ---
  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-50 p-4 md:p-10 font-sans selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto">
        
        {/* Dashboard Header */}
        <header className="flex flex-col lg:flex-row justify-between items-center mb-10 border-b border-slate-800 pb-8 gap-8">
          <div className="flex items-center gap-5 w-full lg:w-auto">
            <button 
                onClick={handleGoBack}
                className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-colors text-slate-400 hover:text-white group"
                title="Back to Landing"
            >
                <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
            </button>
            <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl shadow-purple-500/20">
                    <Bot className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">
                        {symbol} <span className="font-light text-slate-500">Analysis</span>
                    </h1>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{t.poweredBy}</p>
                </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4 w-full lg:w-auto justify-end">
            {data && <div className="hidden xl:block text-right">
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">{t.updateTime}</div>
                <div className="text-xs font-mono text-slate-300">{data.timestamp}</div>
            </div>}
            
            <button 
                onClick={handleRefresh}
                disabled={status === LoadingState.LOADING}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                status === LoadingState.LOADING 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-500/20 active:scale-95'
                }`}
            >
                <RefreshCw className={`w-5 h-5 ${status === LoadingState.LOADING ? 'animate-spin' : ''}`} />
                {status === LoadingState.LOADING ? t.analyzing : t.refresh}
            </button>
          </div>
        </header>

        {status === LoadingState.ERROR && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-200 p-5 rounded-2xl mb-10 text-center font-bold flex items-center justify-center gap-3 animate-in fade-in zoom-in duration-300">
            <Zap className="w-5 h-5" /> {error}
          </div>
        )}

        {status === LoadingState.LOADING ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-8">
            <div className="relative">
                <div className="w-24 h-24 border-4 border-slate-800 rounded-full"></div>
                <div className="w-24 h-24 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin absolute inset-0"></div>
                <Zap className="absolute inset-0 m-auto w-10 h-10 text-indigo-400 animate-pulse" />
            </div>
            <div className="text-center space-y-2">
                <p className="text-2xl font-black text-white">{t.analyzing}</p>
                <p className="text-slate-500 text-sm font-bold uppercase tracking-[0.3em]">{symbol} Market Data & AI Grounding</p>
            </div>
          </div>
        ) : data ? (
          <div className="space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-6 duration-700">
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="col-span-1 lg:col-span-2 flex flex-col gap-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <PriceCard price={data.currentPrice} change={data.priceChange24h} symbol={symbol} lang={lang} />
                  <PredictionWidget trend={data.predictedTrend} label={data.predictedTrendLabel} lang={lang} />
                </div>
                <div className="bg-slate-800/50 p-8 rounded-3xl border border-slate-700/50 shadow-2xl backdrop-blur-sm flex-1">
                  <h3 className="text-slate-500 text-xs font-black uppercase tracking-[0.2em] mb-4">{t.priceTrendRealtime}</h3>
                  <MockChart 
                    currentPriceStr={data.currentPrice} 
                    priceChangePercent={data.priceChange24h} 
                    data={marketHistory}
                    lang={lang}
                  />
                </div>
              </div>
              <div className="col-span-1">
                <SentimentGauge score={data.marketSentimentScore} label={data.marketSentimentLabel} lang={lang} />
              </div>
            </div>

            <MarketNarrative data={data} lang={lang} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                   <TradingSignalCard setup={data.tradingSetup} lang={lang} />
                </div>
                <div className="lg:col-span-1">
                   <RiskRadar data={data.riskAssessment} lang={lang} />
                </div>
            </div>

            <SecondaryMetrics 
              volatility={data.volatilityScore}
              buyingPressure={data.buyingPressureScore}
              macro={data.macroSentimentScore}
              lang={lang}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <OnChainMonitor data={data.onChainAnalysis} lang={lang} />
                <OnChainDigest events={data.onChainEvents} lang={lang} symbol={symbol} />
            </div>

            <IndicatorGrid indicators={data.keyIndicators} lang={lang} />
            <TechChart data={marketHistory} lang={lang} />
            <PersonalizedStrategy currentContext={data} lang={lang} />
            <AnalysisPanel data={data} lang={lang} />
            
            <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 shadow-2xl p-8 backdrop-blur-sm">
               <h3 className="text-slate-400 text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-3">
                 <Newspaper className="w-5 h-5 text-indigo-400" /> {t.news}
               </h3>
               <div className="grid md:grid-cols-2 gap-6">
                 {data.newsHighlights.map((news, idx) => {
                   const { href, isSearch } = getSmartLink(news);
                   return (
                     <a 
                       key={idx} 
                       href={href} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="group block bg-slate-900/40 p-5 rounded-2xl border border-slate-700/50 hover:border-indigo-500/50 hover:bg-slate-900/60 transition-all cursor-pointer"
                     >
                       <h4 className="text-base font-bold text-slate-100 group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
                         {news.title}
                       </h4>
                       <div className="flex justify-between items-center mt-4">
                         <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{news.source}</span>
                         <div className="flex items-center gap-2 text-xs font-bold text-indigo-400/70 group-hover:text-indigo-400 transition-colors">
                            <span>{t.readMore}</span>
                            {isSearch ? <Search className="w-3.5 h-3.5" /> : <LinkIcon className="w-3.5 h-3.5" />}
                         </div>
                       </div>
                     </a>
                   );
                 })}
               </div>
            </div>

            {data.groundingSources && data.groundingSources.length > 0 && (
              <div className="mt-12 pt-8 border-t border-slate-800 bg-slate-800/20 p-8 rounded-3xl">
                <div className="flex items-center gap-3 mb-6">
                    <Quote className="w-5 h-5 text-indigo-500" />
                    <h4 className="text-sm text-slate-400 uppercase font-black tracking-widest">{t.dataSource} <span className="text-slate-600 text-[10px] normal-case ml-2 font-medium">(Verified Grounding)</span></h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.groundingSources.map((source, idx) => (
                    <a 
                      key={idx} 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group flex items-start gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-700/50 hover:border-indigo-500/50 transition-all"
                    >
                      <div className="mt-1 p-2 bg-indigo-500/10 rounded-xl group-hover:bg-indigo-500/20 transition-colors">
                         <ExternalLink className="w-4 h-4 text-indigo-500" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-bold text-slate-300 group-hover:text-indigo-400 truncate transition-colors">
                           {source.title}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate mt-1 font-mono opacity-60">
                           {new URL(source.uri).hostname}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
            
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default App;
