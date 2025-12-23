
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, GroundingSource, PersonalizedAnalysisResponse, Language, MarketOverview } from "../types";

const getLangName = (l: Language) => {
  switch(l) {
      case 'zh': return 'Chinese (Simplified)';
      case 'zh-TW': return 'Chinese (Traditional)';
      case 'en': return 'English';
      case 'ja': return 'Japanese';
      case 'ko': return 'Korean';
      case 'es': return 'Spanish';
      case 'fr': return 'French';
      case 'de': return 'German';
      case 'ru': return 'Russian';
      case 'tr': return 'Turkish';
      case 'pt': return 'Portuguese';
      case 'vi': return 'Vietnamese';
      case 'id': return 'Indonesian';
      case 'hi': return 'Hindi';
      case 'th': return 'Thai';
      case 'uk': return 'Ukrainian';
      case 'ar': return 'Arabic';
      case 'fil': return 'Filipino';
      case 'it': return 'Italian';
      case 'nl': return 'Dutch';
      default: return 'English';
  }
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Enhanced AI call wrapper with retry logic for RPC/Network errors.
 */
async function callAiWithRetry(ai: any, params: any, retries = 2): Promise<any> {
  for (let i = 0; i <= retries; i++) {
    try {
      return await ai.models.generateContent(params);
    } catch (error: any) {
      const isRpcError = error?.message?.includes('Rpc failed') || error?.message?.includes('xhr error') || error?.status === 'UNKNOWN';
      
      if (i < retries) {
        console.warn(`AI Call failed (Attempt ${i + 1}), retrying...`, error.message);
        
        if (isRpcError && i === retries - 1 && params.config?.tools) {
           console.warn("Retrying AI call without googleSearch tool due to persistent RPC errors.");
           delete params.config.tools;
        }
        
        await sleep(1500 * (i + 1));
        continue;
      }
      throw error;
    }
  }
}

export const getMarketOverview = async (lang: Language = 'zh'): Promise<MarketOverview> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const langName = getLangName(lang);
  
  const prompt = `
    Role: Senior Global Macro Crypto Analyst.
    Target Language: ${langName}.
    
    TASK: Scan global crypto markets using Google Search.
    1. Identify current core narrative.
    2. Provide a 3-paragraph market summary.
    3. List top 5 long and short candidates.
    
    STRICT LOCALIZATION RULE:
    - Every text field in the JSON MUST be in ${langName}.
    - DO NOT use English terms like "Bullish", "Bearish", "Fear", "Greed", "High Risk".
    - Example for Chinese: Use "看涨", "看跌", "极度贪婪", "高风险" instead.
  `;

  try {
    const response = await callAiWithRetry(ai, {
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            narrative: { type: Type.STRING },
            summary: { type: Type.STRING },
            topLongs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  symbol: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  confidence: { type: Type.NUMBER }
                },
                required: ["symbol", "reason", "confidence"]
              }
            },
            topShorts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  symbol: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  confidence: { type: Type.NUMBER }
                },
                required: ["symbol", "reason", "confidence"]
              }
            }
          },
          required: ["narrative", "summary", "topLongs", "topShorts"]
        }
      }
    });
    const parsedData = JSON.parse(response.text);
    return { ...parsedData, lastUpdate: new Date().toLocaleTimeString() };
  } catch (error) {
    console.error("Overview Error:", error);
    throw error;
  }
};

export const analyzeCryptoMarket = async (symbol: string = 'BTC', lang: Language = 'zh'): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const langName = getLangName(lang);
  
  const prompt = `
    You are an Institutional Senior Quant Strategist. Analyze **${symbol}** in ${langName}.
    
    STRICT REQUIREMENTS:
    1. Use 'googleSearch' for REAL-TIME data.
    2. LANGUAGE CONSISTENCY: All output text and labels MUST be strictly in ${langName}. 
    3. SPECIFIC LABELS:
       - 'predictedTrendLabel' must be a localized descriptive phrase (e.g. "强力看涨" not "Bullish").
       - 'marketSentimentLabel' must be localized (e.g. "中性偏恐慌" not "Fear").
       - 'riskLevel' must be localized (e.g. "极端风险" not "Extreme").
    4. CITATIONS: In 'marketNarrative' and 'analysisSummary', insert [i] to cite sources.
  `;

  try {
    const response = await callAiWithRetry(ai, {
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            currentPrice: { type: Type.STRING },
            priceChange24h: { type: Type.STRING },
            marketSentimentScore: { type: Type.NUMBER },
            marketSentimentLabel: { type: Type.STRING, description: `Sentiment label in ${langName}` },
            volatilityScore: { type: Type.NUMBER },
            buyingPressureScore: { type: Type.NUMBER },
            macroSentimentScore: { type: Type.NUMBER },
            predictedTrend: { type: Type.STRING, description: "Enum: Bullish, Bearish, or Neutral" },
            predictedTrendLabel: { type: Type.STRING, description: `Trend description in ${langName}` },
            keyIndicators: {
              type: Type.OBJECT,
              properties: {
                fundingRate: { type: Type.STRING },
                openInterest: { type: Type.STRING },
                etfFlow: { type: Type.STRING },
                fearGreedTrend: { type: Type.STRING }
              }
            },
            riskAssessment: {
              type: Type.OBJECT,
              properties: {
                volatilityRisk: { type: Type.NUMBER },
                sentimentRisk: { type: Type.NUMBER },
                onChainRisk: { type: Type.NUMBER },
                macroRisk: { type: Type.NUMBER },
                leverageRisk: { type: Type.NUMBER },
                overallScore: { type: Type.NUMBER },
                riskLevel: { type: Type.STRING, description: `Risk level in ${langName}` },
                riskAttribution: { type: Type.STRING }
              }
            },
            marketNarrative: { type: Type.STRING },
            tradingSetup: {
              type: Type.OBJECT,
              properties: {
                signalType: { type: Type.STRING },
                timeframe: { type: Type.STRING },
                entryZone: { type: Type.STRING },
                targets: { type: Type.ARRAY, items: { type: Type.STRING } },
                stopLoss: { type: Type.STRING },
                invalidation: { type: Type.STRING },
                confidenceScore: { type: Type.NUMBER },
                confidenceDecomposition: {
                  type: Type.OBJECT,
                  properties: {
                    tech: { type: Type.NUMBER },
                    macro: { type: Type.NUMBER },
                    onChain: { type: Type.NUMBER },
                    sentiment: { type: Type.NUMBER }
                  }
                },
                confluenceFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
                supportPrice: { type: Type.STRING },
                resistancePrice: { type: Type.STRING },
                riskRewardRatio: { type: Type.STRING }
              }
            },
            onChainAnalysis: {
              type: Type.OBJECT,
              properties: {
                whaleBehavior: { type: Type.STRING },
                exchangeFlow: { type: Type.STRING },
                summary: { type: Type.STRING },
                communityBuzzScore: { type: Type.NUMBER },
                whaleAccumScore: { type: Type.NUMBER }
              }
            },
            onChainEvents: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  event: { type: Type.STRING },
                  impact: { type: Type.STRING },
                  interpretation: { type: Type.STRING }
                }
              }
            },
            newsHighlights: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, source: { type: Type.STRING }, url: { type: Type.STRING } } } },
            analysisSummary: { type: Type.STRING },
            bullishFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
            bearishFactors: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    const parsedData = JSON.parse(response.text);
    const groundingSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => chunk.web ? { title: chunk.web.title, uri: chunk.web.uri } : null).filter(Boolean) || [];
    return { ...parsedData, groundingSources, timestamp: new Date().toLocaleString() };
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};

export const analyzeUserStrategy = async (userQuery: string, currentContext: AnalysisResult, lang: Language = 'zh'): Promise<PersonalizedAnalysisResponse> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const langName = getLangName(lang);
    const prompt = `
      Context: ${JSON.stringify(currentContext)}. 
      User Query: "${userQuery}". 
      Respond in ${langName} strictly.
      
      STRICT LOCALIZATION:
      - 'riskAssessment.level' must be localized (e.g. "高风险" instead of "High Risk").
      - All explanations must be in ${langName}.
    `;
    try {
      const response = await callAiWithRetry(ai, {
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: { 
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              userViewpoint: { type: Type.STRING },
              riskAssessment: { type: Type.OBJECT, properties: { level: { type: Type.STRING }, score: { type: Type.NUMBER }, explanation: { type: Type.STRING } } },
              dataSupport: { type: Type.ARRAY, items: { type: Type.STRING } },
              dataContradiction: { type: Type.ARRAY, items: { type: Type.STRING } },
              whaleContext: { type: Type.STRING },
              finalVerdict: { type: Type.STRING }
            }
          }
        }
      });
      return JSON.parse(response.text);
    } catch (e) { throw e; }
};
