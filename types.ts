
export type Language = 'en' | 'zh' | 'zh-TW' | 'ja' | 'ko' | 'es' | 'fr' | 'de' | 'ru' | 'tr' | 'pt' | 'vi' | 'id' | 'hi' | 'th' | 'uk' | 'ar' | 'fil' | 'it' | 'nl';

export interface NewsItem {
  title: string;
  source: string;
  url?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface PotentialAsset {
  symbol: string;
  reason: string;
  confidence: number;
}

export interface MarketOverview {
  narrative: string;
  summary: string;
  topLongs: PotentialAsset[];
  topShorts: PotentialAsset[];
  lastUpdate: string;
}

export interface KeyIndicators {
  fundingRate: string;
  openInterest: string;
  etfFlow: string;
  fearGreedTrend: string;
}

export interface TradingSetup {
  signalType: 'Long' | 'Short' | 'Neutral';
  timeframe: 'Scalp' | 'Intraday' | 'Swing';
  entryZone: string;
  targets: string[];
  stopLoss: string;
  invalidation: string;
  confidenceScore: number;
  confidenceDecomposition?: {
    tech: number;
    macro: number;
    onChain: number;
    sentiment: number;
  };
  confluenceFactors: string[];
  riskRewardRatio: string;
  supportPrice: string;
  resistancePrice: string;
}

export interface OnChainAnalysis {
  whaleBehavior: 'Accumulation' | 'Distribution' | 'Dormant';
  exchangeFlow: 'Inflow' | 'Outflow' | 'Neutral';
  summary: string;
  communityBuzzScore?: number; // 0-100
  whaleAccumScore?: number; // 0-100
}

export interface RiskAssessment {
  volatilityRisk: number;
  sentimentRisk: number;
  onChainRisk: number;
  macroRisk: number;
  leverageRisk: number;
  overallScore: number;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Extreme';
  riskAttribution?: string;
}

export interface EvidenceItem {
  point: string;
  source: string;
  url?: string;
}

export interface OnChainEvent {
  time: string;
  event: string;
  impact: 'Bullish' | 'Bearish' | 'Neutral';
  interpretation: string;
  url?: string;
}

export interface PersonalizedAnalysisResponse {
  userViewpoint: string;
  riskAssessment: {
    level: 'Low Risk' | 'Medium Risk' | 'High Risk';
    score: number;
    explanation: string;
  };
  dataSupport: string[];
  dataContradiction: string[];
  whaleContext: string;
  finalVerdict: string;
}

export interface AnalysisResult {
  currentPrice: string;
  priceChange24h: string;
  marketSentimentScore: number;
  marketSentimentLabel: 'Extreme Fear' | 'Fear' | 'Neutral' | 'Greed' | 'Extreme Greed';
  volatilityScore: number;      
  buyingPressureScore: number;  
  macroSentimentScore: number;  
  predictedTrend: 'Bullish' | 'Bearish' | 'Neutral';
  predictedTrendLabel: string;
  keyIndicators: KeyIndicators;
  tradingSetup: TradingSetup;
  onChainAnalysis: OnChainAnalysis;
  riskAssessment: RiskAssessment;
  marketNarrative: string;
  onChainEvents: OnChainEvent[];
  analysisSummary: string;
  bullishFactors: string[];
  bearishFactors: string[];
  evidenceChain?: EvidenceItem[];
  newsHighlights: NewsItem[];
  groundingSources?: GroundingSource[];
  timestamp: string;
}

export interface MarketCandle {
  time: number;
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
