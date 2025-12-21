
export type Language = 'en' | 'zh' | 'zh-TW' | 'ja' | 'ko' | 'es' | 'fr' | 'de' | 'ru' | 'tr' | 'pt' | 'vi' | 'id';

export interface NewsItem {
  title: string;
  source: string;
  url?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface KeyIndicators {
  fundingRate: string;      // e.g. "0.0100%"
  openInterest: string;     // e.g. "$40.5B"
  etfFlow: string;          // e.g. "+$150M"
  fearGreedTrend: string;   // e.g. "Rising" or "Falling"
}

export interface TradingSetup {
  signalType: 'Long' | 'Short' | 'Neutral'; // Direction
  timeframe: 'Scalp' | 'Intraday' | 'Swing'; // Horizon
  entryZone: string;        // e.g. "$95,200 - $95,500"
  targets: string[];        // e.g. ["$96,500", "$98,000"]
  stopLoss: string;         // e.g. "$94,800"
  invalidation: string;     // Reason for SL, e.g. "Close below 4H EMA"
  confidenceScore: number;  // 0-100
  confluenceFactors: string[]; // Reasons supporting the trade e.g. ["RSI Divergence", "Whale Buy"]
  riskRewardRatio: string;
}

export interface OnChainAnalysis {
  whaleBehavior: 'Accumulation' | 'Distribution' | 'Dormant'; // 吸筹/派发/观望
  exchangeFlow: 'Inflow' | 'Outflow' | 'Neutral'; // 交易所净流入/流出
  summary: string; // 链上数据一句话总结
}

// New Interface for 5-Dimension Risk Radar
export interface RiskAssessment {
  volatilityRisk: number; // 0-100 (Price fluctuation risk)
  sentimentRisk: number;  // 0-100 (Contrarian risk, e.g., extreme greed is high risk)
  onChainRisk: number;    // 0-100 (Whale dumping risk)
  macroRisk: number;      // 0-100 (Economic policy/Event risk)
  leverageRisk: number;   // 0-100 (Liquidation cascade risk)
  overallScore: number;   // Average or weighted score
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Extreme';
}

// New Interface for specific On-Chain Events
export interface OnChainEvent {
  time: string; // e.g. "2h ago"
  event: string; // e.g. "5,000 BTC moved to Binance"
  impact: 'Bullish' | 'Bearish' | 'Neutral';
  interpretation: string; // e.g. "Potential selling pressure increasing"
  url?: string; // Optional link to source
}

export interface PersonalizedAnalysisResponse {
  userViewpoint: string;
  riskAssessment: {
    level: 'Low Risk' | 'Medium Risk' | 'High Risk';
    score: number; // 0-100
    explanation: string;
  };
  dataSupport: string[]; // Points from current data that support the user
  dataContradiction: string[]; // Points from current data that contradict the user
  whaleContext: string; // Specific relevance to whale activity
  finalVerdict: string; // Constructive advice
}

export interface AnalysisResult {
  currentPrice: string;
  priceChange24h: string;
  
  // Primary Sentiment
  marketSentimentScore: number; // 0 to 100 (Fear to Greed)
  marketSentimentLabel: 'Extreme Fear' | 'Fear' | 'Neutral' | 'Greed' | 'Extreme Greed';
  
  // Secondary Metrics for Dashboard
  volatilityScore: number;      
  buyingPressureScore: number;  
  macroSentimentScore: number;  

  // Prediction
  predictedTrend: 'Bullish' | 'Bearish' | 'Neutral';
  predictedTrendLabel: string; // e.g. "震荡上行", "触底反弹", "破位下跌"

  // Specific Indicators
  keyIndicators: KeyIndicators;
  
  // New Retail Specific Sections
  tradingSetup: TradingSetup;
  onChainAnalysis: OnChainAnalysis;
  
  // NEW: Risk & Narrative
  riskAssessment: RiskAssessment;
  marketNarrative: string; // Current dominant story (e.g. "ETF Inflows + Halving Supply Shock")
  onChainEvents: OnChainEvent[]; // List of specific whale movements

  analysisSummary: string;
  bullishFactors: string[];
  bearishFactors: string[];
  newsHighlights: NewsItem[];
  groundingSources?: GroundingSource[];
  timestamp: string;
}

export interface MarketCandle {
  time: number; // Unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
