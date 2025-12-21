
import { GoogleGenAI } from "@google/genai";
import { AnalysisResult, GroundingSource, PersonalizedAnalysisResponse, Language } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const analyzeCryptoMarket = async (symbol: string = 'BTC', lang: Language = 'zh'): Promise<AnalysisResult> => {
  if (!apiKey) {
    throw new Error("API Key not found. Please set process.env.API_KEY");
  }

  const modelId = "gemini-3-pro-preview"; 
  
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
  const langName = getLangName(lang);
  
  const prompt = `
    Role: Senior Quant Strategist & Risk Manager.
    Personality: Analytical, data-driven, objective.
    Objective: Analyze **${symbol}** using LATEST real-time market data.
    Output Language: ${langName} (Ensure all text fields are translated accurately).

    **CRITICAL**: You MUST use 'googleSearch' to find the CURRENT price, 24h performance, and LATEST news for ${symbol} within the last 1-6 hours. Do not rely on training data.

    **Analysis Framework**:
    1. **Price Action**: Locate current support/resistance and trend.
    2. **On-Chain Signal**: Search for recent whale movements (Whale Alert) and exchange flows.
    3. **Sentiment Quant**: Calculate sentiment score (0-100) based on social trends and funding rates.
    4. **Risk Radar**: Evaluate 5 dimensions (Volatility, Sentiment, On-Chain, Macro, Leverage).

    **Output Requirement**:
    Strict JSON format only. Fields:
    {
      "currentPrice": "e.g. $95,234.20",
      "priceChange24h": "e.g. +3.42%",
      "marketSentimentScore": 72,
      "marketSentimentLabel": "Greed", 
      "volatilityScore": 45,
      "buyingPressureScore": 65,
      "macroSentimentScore": 58,
      "predictedTrend": "Bullish",
      "predictedTrendLabel": "String in ${langName}", 
      "keyIndicators": {
        "fundingRate": "string", 
        "openInterest": "string",
        "etfFlow": "string", 
        "fearGreedTrend": "Rising" | "Falling" | "Stable"
      },
      "riskAssessment": {
        "volatilityRisk": 40,
        "sentimentRisk": 65, 
        "onChainRisk": 25,
        "macroRisk": 50,
        "leverageRisk": 70,
        "overallScore": 50,
        "riskLevel": "Moderate" 
      },
      "marketNarrative": "One sentence summary of current story in ${langName}",
      "tradingSetup": {
        "signalType": "Long",
        "timeframe": "Intraday", 
        "entryZone": "string",
        "targets": ["string"],
        "stopLoss": "string",
        "invalidation": "string",
        "confidenceScore": 85,
        "riskRewardRatio": "1:2.5",
        "confluenceFactors": ["string"],
        "supportPrice": "string",
        "resistancePrice": "string"
      },
      "onChainAnalysis": {
        "whaleBehavior": "Accumulation", 
        "exchangeFlow": "Outflow", 
        "summary": "string in ${langName}"
      },
      "onChainEvents": [
        {"time": "string", "event": "string", "impact": "Bullish", "interpretation": "string", "url": "string"}
      ],
      "analysisSummary": "Detailed summary in ${langName}",
      "bullishFactors": ["string"],
      "bearishFactors": ["string"],
      "newsHighlights": [
        {"title": "string", "source": "string", "url": "string"}
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1, 
      },
    });

    const text = response.text || "{}";
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
    const jsonString = jsonMatch ? jsonMatch[1] : text;

    let parsedData: any;
    try {
      parsedData = JSON.parse(jsonString);
    } catch (e) {
      console.error("JSON Parse Error:", text);
      throw new Error("AI output was not valid JSON");
    }

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const groundingSources: GroundingSource[] = groundingChunks
      .map((chunk: any) => chunk.web ? { title: chunk.web.title, uri: chunk.web.uri } : null)
      .filter((item: any): item is GroundingSource => item !== null);

    return {
      ...parsedData,
      groundingSources,
      timestamp: new Date().toLocaleString(lang.startsWith('zh') ? 'zh-CN' : 'en-US', { 
        timeZone: 'Asia/Shanghai', 
        hour12: false, 
        month: 'numeric', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit'
      }), 
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const analyzeUserStrategy = async (userQuery: string, currentContext: AnalysisResult, lang: Language = 'zh'): Promise<PersonalizedAnalysisResponse> => {
    if (!apiKey) throw new Error("API Key missing");
    const modelId = "gemini-3-pro-preview";
    
    const getLangName = (l: Language) => {
        switch(l) {
            case 'zh': return 'Chinese (Simplified)';
            case 'zh-TW': return 'Chinese (Traditional)';
            case 'en': return 'English';
            default: return 'English';
        }
    };
    const langName = getLangName(lang);

    const prompt = `
      Market Context: ${JSON.stringify(currentContext)}
      User Strategy to Stress Test: "${userQuery}"
      Role: Risk Auditor. Evaluate if the user's strategy makes sense given current metrics.
      Output Language: ${langName}.
      Output JSON format:
      {
        "userViewpoint": "string",
        "riskAssessment": { "level": "string", "score": 0-100, "explanation": "string" },
        "dataSupport": ["string"],
        "dataContradiction": ["string"],
        "whaleContext": "string",
        "finalVerdict": "string"
      }
    `;

    try {
      const response = await ai.models.generateContent({
        model: modelId,
        contents: prompt,
        config: { temperature: 0.2 }
      });
      const text = response.text || "{}";
      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
      return JSON.parse(jsonMatch ? jsonMatch[1] : text) as PersonalizedAnalysisResponse;
    } catch (e) {
      console.error(e);
      throw e;
    }
};
