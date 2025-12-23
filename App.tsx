
import React, { useState, useEffect } from 'react';
import { analyzeCryptoMarket, getMarketOverview } from './services/geminiService';
import { fetchMarketHistory } from './services/marketData';
import { AnalysisResult, LoadingState, MarketCandle, Language, MarketOverview } from './types';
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
// Added AlertTriangle to imports to fix error on line 355
import { RefreshCw, Newspaper, ExternalLink, Bot, Globe, Search, Link as LinkIcon, Quote, ArrowRight, Zap, ChevronLeft, TrendingUp, TrendingDown, Info, Home, Radar, ShieldCheck, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [marketHistory, setMarketHistory] = useState<MarketCandle[]>([]);
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);
  const [overview, setOverview] = useState<MarketOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lang, setLang] = useState<Language>('zh'); 
  const [symbol, setSymbol] = useState<string>('BTC');
  const [searchInput, setSearchInput] = useState<string>('');

  const t = translations[lang] || translations['en'];

  const handleLoadOverview = async () => {
    setOverviewLoading(true);
    setError(null);
    try {
      const result = await getMarketOverview(lang);
      setOverview(result);
    } catch (e) {
      console.error(e);
      setError(lang === 'zh' ? "获取市场概览失败，请检查网络后重试" : "Failed to load market overview, please check your connection.");
    } finally {
      setOverviewLoading(false);
    }
  };

  // 极高精度格式化逻辑
  const formatDisplayPrice = (val: number | string) => {
    const num = typeof val === 'string' ? parseFloat(val.replace(/[^0-9.]/g, '')) : val;
    if (isNaN(num) || num === 0) return typeof val === 'string' ? val : '0.00';
    
    // 针对不同量级的币种采用不同的有效数字保留策略
    if (num < 0.00000001) return num.toFixed(12);
    if (num < 0.000001) return num.toFixed(10);
    if (num < 0.0001) return num.toFixed(8);
    if (num < 0.01) return num.toFixed(7);
    if (num < 1) return num.toFixed(6);
    if (num < 10) return num.toFixed(4);
    
    return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const performAnalysis = async (targetSymbol: string, targetLang: Language) => {
    if (!targetSymbol) return;
    setStatus(LoadingState.LOADING);
    setError(null);
    const cleanSymbol = targetSymbol.trim().toUpperCase();
    setSymbol(cleanSymbol);
    setLang(targetLang);
    setHasStarted(true);

    try {
      const [aiResult, historyData] = await Promise.all([
        analyzeCryptoMarket(cleanSymbol, targetLang),
        fetchMarketHistory(cleanSymbol)
      ]);
      
      let finalResult = aiResult;
      if (historyData && historyData.length > 0) {
        const latestCandle = historyData[historyData.length - 1];
        const latestPrice = latestCandle.close;
        const prevPrice = historyData[0].close; 
        const changePercent = ((latestPrice - prevPrice) / prevPrice) * 100;
        const sign = changePercent >= 0 ? '+' : '';
        
        // 使用极高精度格式化价格
        const displayPrice = `$${formatDisplayPrice(latestPrice)}`;

        finalResult = {
            ...aiResult,
            currentPrice: displayPrice,
            priceChange24h: `${sign}${changePercent.toFixed(2)}%`
        };
      }
      setData(finalResult);
      setMarketHistory(historyData);
      setStatus(LoadingState.SUCCESS);
    } catch (err) {
      console.error(err);
      setError(targetLang === 'zh' ? "数据抓取或 AI 分析失败。请检查币种符号(如 BTC)是否正确，或稍后重试。" : "Analysis or data fetch failed. Please check the symbol (e.g., BTC) and your connection.");
      setStatus(LoadingState.ERROR);
    }
  };

  const handleRefresh = () => {
    if (symbol) {
      performAnalysis(symbol, lang);
    }
  };

  const handleLandingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performAnalysis(searchInput.trim() || 'BTC', lang);
  };

  const handleGoBack = () => {
    setHasStarted(false);
    setData(null);
    setStatus(LoadingState.IDLE);
    setSearchInput('');
    setError(null);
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

  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-slate-50 font-sans flex flex-col relative overflow-hidden selection:bg-indigo-500/30 pb-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-6xl mx-auto w-full px-6 pt-16 z-10 flex flex-col items-center">
            <div className="text-center space-y-6 mb-12">
                <div className="flex justify-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl transform -rotate-6 hover:rotate-0 transition-transform">
                        <Bot className="w-10 h-10 text-white" />
                    </div>
                </div>
                <h1 className="text-4xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tighter">
                    {t.appTitle}
                </h1>
                <p className="text-slate-400 font-medium max-w-md mx-auto">{t.heroSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-slate-800/40 backdrop-blur-xl p-8 rounded-[2rem] border border-slate-700/50 shadow-2xl">
                        <form onSubmit={handleLandingSubmit} className="space-y-6">
                            <div className="space-y-4">
                                <div className="relative group">
                                    <input 
                                        type="text" 
                                        value={searchInput}
                                        onChange={(e) => setSearchInput(e.target.value)}
                                        placeholder="BTC, ETH, PEPE..."
                                        className="w-full bg-slate-900/80 border border-slate-700 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500 transition-all uppercase placeholder:normal-case font-bold"
                                    />
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5 group-focus-within:text-indigo-400" />
                                </div>
                                <div className="relative group">
                                    <select 
                                        value={lang}
                                        onChange={(e) => setLang(e.target.value as Language)}
                                        className="w-full appearance-none bg-slate-900/80 border border-slate-700 text-slate-200 rounded-2xl p-4 pl-12 cursor-pointer font-semibold"
                                    >
                                        <option value="zh">简体中文 (CN)</option>
                                        <option value="zh-TW">繁體中文 (TW)</option>
                                        <option value="en">English (US)</option>
                                        <option value="ja">日本語 (JP)</option>
                                        <option value="ko">한국어 (KR)</option>
                                        <option value="hi">हिन्दी (IN)</option>
                                        <option value="th">ไทย (TH)</option>
                                        <option value="vi">Tiếng Việt (VN)</option>
                                        <option value="id">Bahasa Indonesia (ID)</option>
                                        <option value="ar">العربية (AR)</option>
                                        <option value="ru">Русский (RU)</option>
                                        <option value="es">Español (ES)</option>
                                        <option value="pt">Português (BR)</option>
                                        <option value="tr">Türkçe (TR)</option>
                                        <option value="fr">Français (FR)</option>
                                        <option value="de">Deutsch (DE)</option>
                                        <option value="it">Italiano (IT)</option>
                                        <option value="nl">Nederlands (NL)</option>
                                        <option value="uk">Українська (UA)</option>
                                        <option value="fil">Filipino (PH)</option>
                                    </select>
                                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                </div>
                            </div>
                            <button 
                                type="submit" 
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 active:scale-[0.98]"
                            >
                                <Zap className="w-5 h-5 fill-current" />
                                {t.startAnalysis}
                            </button>
                            {error && (
                                <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-xs font-bold animate-pulse text-center">
                                    {error}
                                </div>
                            )}
                        </form>
                    </div>

                    {overview && (
                        <div className="bg-gradient-to-br from-indigo-900/40 to-slate-800/40 p-6 rounded-[2rem] border border-indigo-500/20 animate-in zoom-in duration-500">
                            <h3 className="text-indigo-300 text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                                <Info className="w-4 h-4" /> {t.marketNarrativeShort}
                            </h3>
                            <p className="text-slate-100 font-bold leading-relaxed">"{overview.narrative}"</p>
                        </div>
                    )}
                </div>

                <div className="lg:col-span-8">
                    {!overview && !overviewLoading ? (
                        <div className="bg-slate-800/20 border-2 border-dashed border-slate-700/50 rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center space-y-8 h-full min-h-[400px]">
                            <div className="relative">
                                <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-2xl animate-pulse"></div>
                                <Radar className="w-20 h-20 text-indigo-500/60 relative z-10" />
                            </div>
                            <div className="space-y-3 max-w-sm">
                                <h3 className="text-2xl font-black text-slate-200">{t.marketOverview}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed">
                                    {lang === 'zh' 
                                        ? "点击下方按钮，由 AI 深度扫描全球加密市场基本面、核心叙事及潜力币种建议。" 
                                        : "Click below to trigger an AI deep scan of global crypto fundamentals, narratives, and potential opportunities."}
                                </p>
                            </div>
                            <button 
                                onClick={handleLoadOverview}
                                className="px-8 py-4 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-2xl text-white font-bold flex items-center gap-3 transition-all hover:scale-105 active:scale-95 shadow-lg"
                            >
                                <Bot className="w-5 h-5 text-indigo-400" />
                                {lang === 'zh' ? "开始全局扫描" : "Start Global Scan"}
                            </button>
                        </div>
                    ) : overviewLoading ? (
                        <div className="bg-slate-800/20 p-20 rounded-[2.5rem] flex flex-col items-center justify-center border border-slate-700/30 h-full min-h-[400px]">
                            <div className="relative mb-8">
                                <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                                <Radar className="absolute inset-0 m-auto w-8 h-8 text-indigo-400" />
                            </div>
                            <span className="text-indigo-400 font-black uppercase tracking-[0.3em] text-sm">{t.loadingOverview}</span>
                            <p className="text-slate-500 text-xs mt-4 animate-pulse">
                                {lang === 'zh' ? "正在通过 Google Search 汇总实时宏观资讯..." : "GATHERING MACRO DATA VIA GOOGLE SEARCH..."}
                            </p>
                        </div>
                    ) : overview ? (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-700">
                            <div className="bg-slate-800/40 p-8 rounded-[2.5rem] border border-slate-700/50 shadow-2xl">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-slate-500 text-xs font-black uppercase tracking-widest flex items-center gap-2">
                                        <Newspaper className="w-4 h-4 text-indigo-400" /> {t.marketOverview}
                                    </h3>
                                    <span className="text-[10px] text-slate-600 font-mono font-bold uppercase">{t.updateTime}: {overview.lastUpdate}</span>
                                </div>
                                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{overview.summary}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-emerald-500/5 p-6 rounded-[2rem] border border-emerald-500/20">
                                    <h4 className="text-emerald-400 text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <TrendingUp className="w-4 h-4" /> {t.topLongs}
                                    </h4>
                                    <div className="space-y-4">
                                        {overview.topLongs.map((item, i) => (
                                            <div key={i} className="group bg-slate-900/40 p-3 rounded-xl border border-emerald-500/10 cursor-pointer hover:bg-emerald-500/10 transition-colors" onClick={() => performAnalysis(item.symbol, lang)}>
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="text-white font-black group-hover:text-emerald-400 transition-colors">{item.symbol}</span>
                                                    <span className="text-emerald-500 text-[10px] font-bold">{item.confidence}% Conf.</span>
                                                </div>
                                                <p className="text-slate-400 text-[11px] leading-tight italic">"{item.reason}"</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-rose-500/5 p-6 rounded-[2rem] border border-rose-500/20">
                                    <h4 className="text-rose-400 text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <TrendingDown className="w-4 h-4" /> {t.topShorts}
                                    </h4>
                                    <div className="space-y-4">
                                        {overview.topShorts.map((item, i) => (
                                            <div key={i} className="group bg-slate-900/40 p-3 rounded-xl border border-rose-500/10 cursor-pointer hover:bg-rose-500/10 transition-colors" onClick={() => performAnalysis(item.symbol, lang)}>
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="text-white font-black group-hover:text-rose-400 transition-colors">{item.symbol}</span>
                                                    <span className="text-rose-500 text-[10px] font-bold">{item.confidence}% Risk</span>
                                                </div>
                                                <p className="text-slate-400 text-[11px] leading-tight italic">"{item.reason}"</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={handleLoadOverview}
                                className="w-full py-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-xl text-slate-500 hover:text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2"
                            >
                                <RefreshCw className="w-3 h-3" /> {lang === 'zh' ? "刷新全局数据" : "REFRESH GLOBAL DATA"}
                            </button>
                        </div>
                    ) : null}
                </div>
            </div>
            
            <div className="mt-12 text-sm text-slate-600 font-bold uppercase tracking-widest opacity-60">
                {t.poweredBy}
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-50 p-4 md:p-10 font-sans selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col lg:flex-row justify-between items-center mb-10 border-b border-slate-800 pb-8 gap-8">
          <div className="flex items-center gap-5 w-full lg:w-auto">
            <button onClick={handleGoBack} className="flex items-center gap-2 p-3 bg-slate-800 hover:bg-indigo-600 rounded-xl border border-slate-700 transition-all text-slate-400 hover:text-white font-bold text-xs uppercase group">
                <Home className="w-4 h-4" /> {t.backToHome}
            </button>
            <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl shadow-purple-500/20">
                    <Bot className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">
                        {symbol} <span className="font-light text-slate-500">Analysis</span>
                    </h1>
                </div>
            </div>
          </div>
          <div className="flex items-center gap-4 w-full lg:w-auto justify-end">
            <button onClick={handleRefresh} disabled={status === LoadingState.LOADING} className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${status === LoadingState.LOADING ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-500/20'}`}>
                <RefreshCw className={`w-5 h-5 ${status === LoadingState.LOADING ? 'animate-spin' : ''}`} />
                {status === LoadingState.LOADING ? t.analyzing : t.refresh}
            </button>
          </div>
        </header>

        {status === LoadingState.LOADING ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-8">
            <div className="relative">
                <div className="w-24 h-24 border-4 border-slate-800 rounded-full"></div>
                <div className="w-24 h-24 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin absolute inset-0"></div>
                <Zap className="absolute inset-0 m-auto w-10 h-10 text-indigo-400 animate-pulse" />
            </div>
            <p className="text-2xl font-black text-white">{t.analyzing}</p>
          </div>
        ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-3xl max-w-lg mb-8">
                    <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-black text-white mb-2">{lang === 'zh' ? '分析出现错误' : 'Analysis Error'}</h2>
                    <p className="text-slate-400 font-bold">{error}</p>
                </div>
                <button onClick={handleGoBack} className="flex items-center gap-2 px-8 py-4 bg-slate-800 hover:bg-indigo-600 rounded-2xl border border-slate-700 transition-all text-white font-black uppercase tracking-widest shadow-2xl">
                    <ChevronLeft className="w-5 h-5" /> {lang === 'zh' ? '返回首页重新输入' : 'Back to Home'}
                </button>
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
                  <MockChart currentPriceStr={data.currentPrice} priceChangePercent={data.priceChange24h} data={marketHistory} lang={lang} />
                </div>
              </div>
              <div className="col-span-1">
                <SentimentGauge score={data.marketSentimentScore} label={data.marketSentimentLabel} lang={lang} />
              </div>
            </div>

            <MarketNarrative data={data} lang={lang} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2"><TradingSignalCard setup={data.tradingSetup} lang={lang} /></div>
                <div className="lg:col-span-1"><RiskRadar data={data.riskAssessment} lang={lang} /></div>
            </div>

            <SecondaryMetrics volatility={data.volatilityScore} buyingPressure={data.buyingPressureScore} macro={data.macroSentimentScore} lang={lang} />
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
               <div className="grid md:grid-cols-2 gap-6 mb-10">
                 {data.newsHighlights.map((news, idx) => {
                   const { href, isSearch } = getSmartLink(news);
                   return (
                     <a key={idx} href={href} target="_blank" rel="noopener noreferrer" className="group block bg-slate-900/40 p-5 rounded-2xl border border-slate-700/50 hover:border-indigo-500/50 hover:bg-slate-900/60 transition-all cursor-pointer">
                       <h4 className="text-base font-bold text-slate-100 group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">{news.title}</h4>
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

               {data.groundingSources && data.groundingSources.length > 0 && (
                  <section className="pt-10 border-t border-slate-700/50">
                    <div className="flex items-center gap-3 mb-6">
                        <Quote className="w-5 h-5 text-indigo-500" />
                        <h4 className="text-sm text-slate-400 uppercase font-black tracking-widest">{t.dataSource} <span className="text-slate-600 text-[10px] normal-case ml-2 font-medium">(AI Real-time Grounded Sources)</span></h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {data.groundingSources.map((source, idx) => (
                        <a key={idx} href={source.uri} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-700/50 hover:border-indigo-500/50 hover:bg-slate-900 transition-all shadow-sm">
                          <div className="mt-1 p-2 bg-indigo-500/10 rounded-xl group-hover:bg-indigo-500/20 transition-colors"><ExternalLink className="w-4 h-4 text-indigo-500" /></div>
                          <div className="overflow-hidden">
                            <div className="text-xs font-bold text-slate-300 group-hover:text-indigo-400 truncate transition-colors">{source.title}</div>
                            <div className="text-[10px] text-slate-500 truncate mt-1 font-mono opacity-60">{new URL(source.uri).hostname}</div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </section>
                )}
            </div>

            <div className="flex justify-center mt-10">
                <button onClick={handleGoBack} className="flex items-center gap-2 px-8 py-4 bg-slate-800 hover:bg-indigo-600 rounded-2xl border border-slate-700 transition-all text-white font-black uppercase tracking-widest group shadow-2xl">
                    <Home className="w-5 h-5" /> {t.backToHome}
                </button>
            </div>

            <footer className="text-center pt-10 text-slate-600 text-[10px] uppercase font-bold tracking-[0.3em]">
               {t.poweredBy} &bull; Analysis provided by Gemini 3.0 Pro &bull; {data.timestamp}
            </footer>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default App;
