
import React, { useState, useEffect } from 'react';
import { analyzeCryptoMarket } from './services/geminiService';
import { fetchMarketHistory } from './services/marketData';
import { AnalysisResult, LoadingState, MarketCandle, Language, NewsItem } from './types';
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
import { RefreshCw, Newspaper, ExternalLink, Bot, Globe, Search, Link as LinkIcon, Quote } from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [marketHistory, setMarketHistory] = useState<MarketCandle[]>([]);
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);
  const [error, setError] = useState<string | null>(null);

  // Internationalization & Customization State
  // UPDATED: Default to English
  const [lang, setLang] = useState<Language>('en');
  const [symbol, setSymbol] = useState<string>('BTC');
  const [searchInput, setSearchInput] = useState<string>('BTC');

  const t = translations[lang] || translations['en'];

  const fetchData = async () => {
    setStatus(LoadingState.LOADING);
    setError(null);
    try {
      const [aiResult, historyData] = await Promise.all([
        analyzeCryptoMarket(symbol, lang),
        fetchMarketHistory(symbol)
      ]);
      
      // REAL-TIME SYNC:
      // Overwrite the price from AI (which might be slightly delayed) 
      // with the latest close price from the minute-level market data.
      let finalResult = aiResult;
      if (historyData && historyData.length > 0) {
        const latestCandle = historyData[historyData.length - 1];
        const latestPrice = latestCandle.close;
        const prevPrice = historyData[0].close; // Price 24h ago (since we fetch 1440 mins)
        
        // Calculate real 24h change based on data, not just AI hallucination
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
      setError(lang === 'zh' ? "AI 分析或数据服务暂时不可用，请检查网络或 API Key 设置。" : "AI Service or Data unavailable. Check Network/API Key.");
      setStatus(LoadingState.ERROR);
    }
  };

  useEffect(() => {
    // Clear data when symbol changes to force a "clean" loading state for the new symbol
    setData(null);
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, lang]); // Refetch when symbol or language changes

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
        setSymbol(searchInput.trim().toUpperCase());
    }
  };

  // Logic to handle refresh button click:
  // If input is different from current symbol, update symbol (triggers fetch via useEffect).
  // If input is same, force a fetch.
  const handleRefreshClick = () => {
    const targetSymbol = searchInput.trim().toUpperCase();
    if (targetSymbol && targetSymbol !== symbol) {
      setSymbol(targetSymbol);
    } else {
      fetchData();
    }
  };

  // Robust Link Strategy
  const getSmartLink = (item: { url?: string; title?: string; source?: string; event?: string }) => {
    // 1. Try to use the provided URL if it's valid
    if (item.url && (item.url.startsWith('http://') || item.url.startsWith('https://'))) {
        return { href: item.url, isSearch: false };
    }
    
    // 2. Fallback: Construct a Google Search query
    // Combine available fields for a better search query
    const queryParts = [
        symbol,
        item.title || item.event || '',
        item.source || 'crypto news'
    ];
    const query = queryParts.join(' ').trim();
    
    return {
        href: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        isSearch: true
    };
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="flex flex-col lg:flex-row justify-between items-center mb-8 border-b border-slate-700 pb-6 gap-6 lg:gap-0">
          <div className="flex items-center gap-3 w-full lg:w-auto justify-center lg:justify-start">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20 flex-shrink-0">
              <Bot className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                {symbol} {t.appTitle}
              </h1>
              <p className="text-slate-400 text-xs">{t.poweredBy}</p>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-4 w-full lg:w-auto">
            {/* Search Box */}
            <form onSubmit={handleSearch} className="relative w-full md:w-48">
                <input 
                    type="text" 
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg py-2 pl-3 pr-10 text-sm focus:outline-none focus:border-indigo-500 transition-colors uppercase"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                    <Search className="w-4 h-4" />
                </button>
            </form>

            <div className="flex items-center gap-3">
                {/* Language Select Dropdown */}
                <div className="relative">
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">
                     <Globe className="w-4 h-4 text-slate-400" />
                  </div>
                  <select 
                    value={lang}
                    onChange={(e) => setLang(e.target.value as Language)}
                    className="appearance-none bg-slate-800 border border-slate-600 text-slate-300 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-8 pr-8 py-2 cursor-pointer hover:border-slate-500 transition-colors font-medium"
                  >
                    <option value="en">English (US)</option>
                    <option value="zh">中文 (CN)</option>
                    <option value="zh-TW">繁體中文 (TW)</option>
                    <option value="ru">Русский (RU)</option>
                    <option value="ko">한국어 (KR)</option>
                    <option value="ja">日本語 (JP)</option>
                    <option value="es">Español (ES)</option>
                    <option value="pt">Português (BR)</option>
                    <option value="tr">Türkçe (TR)</option>
                    <option value="vi">Tiếng Việt (VN)</option>
                    <option value="de">Deutsch (DE)</option>
                    <option value="fr">Français (FR)</option>
                    <option value="id">Bahasa (ID)</option>
                  </select>
                </div>

                {data && <span className="text-xs text-slate-500 hidden xl:block whitespace-nowrap">{t.updateTime}: {data.timestamp}</span>}
                
                <button 
                  onClick={handleRefreshClick}
                  disabled={status === LoadingState.LOADING}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                    status === LoadingState.LOADING 
                      ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                  }`}
                >
                  <RefreshCw className={`w-4 h-4 ${status === LoadingState.LOADING ? 'animate-spin' : ''}`} />
                  {status === LoadingState.LOADING ? t.analyzing : t.refresh}
                </button>
            </div>
          </div>
        </header>

        {status === LoadingState.ERROR && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-lg mb-8 text-center">
            {error}
          </div>
        )}

        {status === LoadingState.IDLE || status === LoadingState.LOADING ? (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-400 mb-2">{t.analyzing}</p>
            <p className="text-slate-500 text-sm uppercase">{symbol} Market Data & Sentiment</p>
          </div>
        ) : data ? (
          <div className="space-y-6 pb-12">
            
            {/* Row 1: Key Metrics (Price, Prediction, Sentiment) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="col-span-1 lg:col-span-2 flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <PriceCard price={data.currentPrice} change={data.priceChange24h} symbol={symbol} lang={lang} />
                  <PredictionWidget trend={data.predictedTrend} label={data.predictedTrendLabel} lang={lang} />
                </div>
                {/* Real Data Chart */}
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg flex-1">
                  <h3 className="text-slate-400 text-xs font-semibold uppercase mb-2">{t.priceTrendRealtime}</h3>
                  <MockChart 
                    currentPriceStr={data.currentPrice} 
                    priceChangePercent={data.priceChange24h} 
                    data={marketHistory}
                    lang={lang}
                  />
                </div>
              </div>
              {/* Right Column: Sentiment */}
              <div className="col-span-1 flex flex-col gap-6">
                <SentimentGauge score={data.marketSentimentScore} label={data.marketSentimentLabel} lang={lang} />
              </div>
            </div>

            {/* Row 2: Market Narrative & Narrative Summary */}
            <MarketNarrative data={data} lang={lang} />

            {/* Row 3: Strategy & Risk */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                   <TradingSignalCard setup={data.tradingSetup} lang={lang} />
                </div>
                <div className="lg:col-span-1">
                   <RiskRadar data={data.riskAssessment} lang={lang} />
                </div>
            </div>

            {/* Row 4: Secondary Metrics */}
            <SecondaryMetrics 
              volatility={data.volatilityScore}
              buyingPressure={data.buyingPressureScore}
              macro={data.macroSentimentScore}
              lang={lang}
            />

            {/* Row 5: Detailed OnChain Data */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <OnChainMonitor data={data.onChainAnalysis} lang={lang} />
                <OnChainDigest events={data.onChainEvents} lang={lang} symbol={symbol} />
            </div>

            {/* Row 6: Indicators & Tech Chart */}
            <IndicatorGrid indicators={data.keyIndicators} lang={lang} />
            <TechChart data={marketHistory} lang={lang} />

            {/* Row 7: Personalized Strategy (NEW) */}
            <PersonalizedStrategy currentContext={data} lang={lang} />

            {/* Row 8: Deep Analysis & News */}
            <AnalysisPanel data={data} lang={lang} />
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg p-6">
               <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-4 flex items-center gap-2">
                 <Newspaper className="w-4 h-4 text-blue-400" /> {t.news}
               </h3>
               <div className="grid md:grid-cols-2 gap-4">
                 {data.newsHighlights.map((news, idx) => {
                   const { href, isSearch } = getSmartLink(news);
                   return (
                     <a 
                       key={idx} 
                       href={href} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="group block bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 hover:border-indigo-500/50 transition-colors cursor-pointer"
                     >
                       <h4 className="text-sm font-medium text-slate-200 group-hover:text-indigo-300 transition-colors line-clamp-2">
                         {news.title}
                       </h4>
                       <div className="flex justify-between items-center mt-2">
                         <span className="text-xs text-slate-500">{news.source}</span>
                         <div className="flex items-center gap-1 text-xs text-slate-600 group-hover:text-indigo-400 transition-colors">
                            <span>{t.readMore}</span>
                            {isSearch ? <Search className="w-3 h-3" /> : <LinkIcon className="w-3 h-3" />}
                         </div>
                       </div>
                     </a>
                   );
                 })}
               </div>
            </div>

            {/* Footer Sources - RAG References */}
            {data.groundingSources && data.groundingSources.length > 0 && (
              <div className="mt-8 pt-6 border-t border-slate-800 bg-slate-800/30 p-6 rounded-xl">
                <div className="flex items-center gap-2 mb-4">
                    <Quote className="w-4 h-4 text-indigo-400" />
                    <h4 className="text-sm text-slate-300 uppercase font-semibold">{t.dataSource} <span className="text-slate-500 text-xs normal-case">(Google Search Grounding / RAG)</span></h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {data.groundingSources.map((source, idx) => (
                    <a 
                      key={idx} 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group flex items-start gap-3 p-3 rounded-lg bg-slate-900/50 border border-slate-700/50 hover:border-indigo-500/50 hover:bg-slate-900 transition-all"
                    >
                      <div className="mt-1 p-1.5 bg-indigo-500/10 rounded-full group-hover:bg-indigo-500/20 transition-colors">
                         <ExternalLink className="w-3 h-3 text-indigo-400" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-medium text-slate-300 group-hover:text-indigo-300 truncate transition-colors">
                           {source.title}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate mt-0.5 font-mono opacity-70">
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
