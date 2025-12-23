
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, GroundingSource, PersonalizedAnalysisResponse, Language, MarketOverview } from "../types";

const getLangName = (l: Language) => {
  switch(l) {
      case 'zh': return 'Chinese (Simplified)';
      case 'zh-TW': return 'Chinese (Traditional)';
      case 'en': return 'English';
      case 'ja': return 'Japanese';
      case 'ko': return 'Korean';
      default: return 'English';
  }
};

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
    
    IMPORTANT: Every single text property in the JSON output MUST be in ${langName}. 
    STRICTLY FORBIDDEN: Do not use terms like "Bullish", "Bearish", "Neutral". Use ${langName} equivalents like "看涨", "看跌", "中性".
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
    
    REQUIREMENTS:
    1. Use 'googleSearch' for REAL-TIME data.
    2. LANGUAGE: All output text (summary, labels, reason, attribution) MUST be in ${langName}. 
       NO ENGLISH ALLOWED for sentiments (e.g., use "极度贪婪" instead of "Extreme Greed", "中性偏空" instead of "Neutral-Bearish").
    3. CITATIONS: In 'marketNarrative' and 'analysisSummary', insert [i] (specifically the character 'i' inside square brackets) to cite sources from the 'evidenceChain'.
    4. DECOMPOSITION: Break confidence (0-100) into tech, macro, onChain, sentiment.
    5. ATTRIBUTION: Explain the 2 highest risk factors in 'riskAttribution'.
    6. DIVERGENCE: Provide 'communityBuzzScore' (retail social intensity) and 'whaleAccumScore' (whale buying intensity).
    7. PRECISION: For small tokens, provide support/resistance with high decimal precision.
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
                riskLevel: { type: Type.STRING },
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
            evidenceChain: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  point: { type: Type.STRING },
                  source: { type: Type.STRING },
                  url: { type: Type.STRING }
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
    const prompt = `Market Context: ${JSON.stringify(currentContext)}. User View: "${userQuery}". Respond in ${langName} strictly. Output JSON. All text fields in ${langName}. NO ENGLISH.`;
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
