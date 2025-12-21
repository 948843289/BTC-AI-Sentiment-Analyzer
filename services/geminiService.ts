
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, GroundingSource, PersonalizedAnalysisResponse, Language, MarketOverview } from "../types";

// Helper to get language name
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
      default: return 'English';
  }
};

/**
 * 获取市场宏观基本面及潜力币种建议
 */
export const getMarketOverview = async (lang: Language = 'zh'): Promise<MarketOverview> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const langName = getLangName(lang);

  const prompt = `
    Role: Senior Global Macro Crypto Analyst.
    Objective: Provide a real-time fundamental overview of the global crypto market.
    Target Language: ${langName}.

    **TASKS**:
    1. **Google Search**: Find current dominant themes (ETF flows, US economic data impact on crypto, major regulatory news).
    2. **Analysis**: 
       - Identify 5 "Top Long" potential coins based on current momentum, news, or technical breakouts.
       - Identify 5 "Top Short" potential coins based on overhead resistance, distribution, or negative news.
    3. **Enforcement**: EVERY STRING field must be in ${langName}. 

    **OUTPUT JSON SCHEMA**:
    {
      "narrative": "One sentence key theme in ${langName}",
      "summary": "Multi-paragraph fundamental summary in ${langName}",
      "topLongs": [{"symbol": "BTC", "reason": "reason in ${langName}", "confidence": 0-100}],
      "topShorts": [{"symbol": "XRP", "reason": "reason in ${langName}", "confidence": 0-100}]
    }
  `;

  try {
    const response = await ai.models.generateContent({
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
    return {
      ...parsedData,
      lastUpdate: new Date().toLocaleTimeString()
    };
  } catch (error) {
    console.error("Market Overview Error:", error);
    throw error;
  }
};

/**
 * 针对特定币种进行深度分析
 */
export const analyzeCryptoMarket = async (symbol: string = 'BTC', lang: Language = 'zh'): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const langName = getLangName(lang);
  
  const prompt = `
    Role: Senior Quant Strategist & Crypto Data Scientist.
    Task: Provide a REAL-TIME institutional analysis for **${symbol}**.
    Target Language: ${langName}.

    **CRITICAL INSTRUCTIONS**:
    1. **LANGUAGE ENFORCEMENT**: Every single string field in the JSON response MUST be written in ${langName}.
    2. **Real-time Data**: You MUST use 'googleSearch' tool to find the ABSOLUTE LATEST price and news.
    3. **High Precision**: If the asset price is small (e.g. PEPE), output high precision like "$0.00000123".
  `;

  try {
    const response = await ai.models.generateContent({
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
            marketSentimentLabel: { type: Type.STRING },
            volatilityScore: { type: Type.NUMBER },
            buyingPressureScore: { type: Type.NUMBER },
            macroSentimentScore: { type: Type.NUMBER },
            predictedTrend: { type: Type.STRING },
            predictedTrendLabel: { type: Type.STRING },
            keyIndicators: {
              type: Type.OBJECT,
              properties: {
                fundingRate: { type: Type.STRING },
                openInterest: { type: Type.STRING },
                etfFlow: { type: Type.STRING },
                fearGreedTrend: { type: Type.STRING }
              },
              required: ["fundingRate", "openInterest", "etfFlow", "fearGreedTrend"]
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
                riskLevel: { type: Type.STRING }
              },
              required: ["volatilityRisk", "sentimentRisk", "onChainRisk", "macroRisk", "leverageRisk", "overallScore", "riskLevel"]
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
                riskRewardRatio: { type: Type.STRING },
                confluenceFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
                supportPrice: { type: Type.STRING },
                resistancePrice: { type: Type.STRING }
              },
              required: ["signalType", "timeframe", "entryZone", "targets", "stopLoss", "invalidation", "confidenceScore", "riskRewardRatio", "confluenceFactors", "supportPrice", "resistancePrice"]
            },
            onChainAnalysis: {
              type: Type.OBJECT,
              properties: {
                whaleBehavior: { type: Type.STRING },
                exchangeFlow: { type: Type.STRING },
                summary: { type: Type.STRING }
              },
              required: ["whaleBehavior", "exchangeFlow", "summary"]
            },
            onChainEvents: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  event: { type: Type.STRING },
                  impact: { type: Type.STRING },
                  interpretation: { type: Type.STRING },
                  url: { type: Type.STRING }
                },
                required: ["time", "event", "impact", "interpretation"]
              }
            },
            analysisSummary: { type: Type.STRING },
            bullishFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
            bearishFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
            newsHighlights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  source: { type: Type.STRING },
                  url: { type: Type.STRING }
                },
                required: ["title", "source"]
              }
            }
          },
          required: [
            "currentPrice", "priceChange24h", "marketSentimentScore", "marketSentimentLabel",
            "volatilityScore", "buyingPressureScore", "macroSentimentScore", "predictedTrend",
            "predictedTrendLabel", "keyIndicators", "riskAssessment", "marketNarrative",
            "tradingSetup", "onChainAnalysis", "onChainEvents", "analysisSummary",
            "bullishFactors", "bearishFactors", "newsHighlights"
          ]
        }
      },
    });

    const parsedData = JSON.parse(response.text);
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const groundingSources: GroundingSource[] = groundingChunks
      .map((chunk: any) => chunk.web ? { title: chunk.web.title, uri: chunk.web.uri } : null)
      .filter((item: any): item is GroundingSource => item !== null);

    return {
      ...parsedData,
      groundingSources,
      timestamp: new Date().toLocaleString()
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const analyzeUserStrategy = async (userQuery: string, currentContext: AnalysisResult, lang: Language = 'zh'): Promise<PersonalizedAnalysisResponse> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const langName = getLangName(lang);

    const prompt = `
      Market Context: ${JSON.stringify(currentContext)}
      User Strategy to Stress Test: "${userQuery}"
      Analyze if the user's view is valid against real-time data.
      IMPORTANT: All generated text MUST be in ${langName}.
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: { 
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              userViewpoint: { type: Type.STRING },
              riskAssessment: {
                type: Type.OBJECT,
                properties: {
                  level: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                  explanation: { type: Type.STRING }
                },
                required: ["level", "score", "explanation"]
              },
              dataSupport: { type: Type.ARRAY, items: { type: Type.STRING } },
              dataContradiction: { type: Type.ARRAY, items: { type: Type.STRING } },
              whaleContext: { type: Type.STRING },
              finalVerdict: { type: Type.STRING }
            },
            required: ["userViewpoint", "riskAssessment", "dataSupport", "dataContradiction", "whaleContext", "finalVerdict"]
          }
        }
      });
      return JSON.parse(response.text) as PersonalizedAnalysisResponse;
    } catch (e) {
      console.error(e);
      throw e;
    }
};
