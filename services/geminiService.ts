
import { GoogleGenAI } from "@google/genai";
import { AnalysisResult, GroundingSource, PersonalizedAnalysisResponse, Language } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const analyzeCryptoMarket = async (symbol: string = 'BTC', lang: Language = 'zh'): Promise<AnalysisResult> => {
  if (!apiKey) {
    throw new Error("API Key not found. Please set process.env.API_KEY");
  }

  // UPGRADE: Using Gemini 3 Pro Preview for complex reasoning tasks
  const modelId = "gemini-3-pro-preview"; 
  
  const getLangName = (l: Language) => {
    switch(l) {
        case 'zh': return 'Chinese (Simplified)';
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
    Role: Ruthless Hedge Fund Risk Manager & Quant Strategist.
    Personality: Cold, objective, data-driven. Zero emotional attachment to "number go up".
    Objective: Provide a SYSTEMATIC, high-probability trading plan for **${symbol}**.
    Output Language: ${langName} (Strictly for all text fields).

    **SYSTEMATIC STRATEGY RULES (STRICT):**
    1. **ZERO BIAS**: You are not a retail "moon-boy". You are a risk manager. If market structure is broken, signal "Short". If accumulation is present, signal "Long".
    2. **Dual-Directional Mindset**: Explicitly evaluate both Bullish and Bearish scenarios, then commit to the highest probability one in the 'tradingSetup'.
    3. **Precision**: Do not give vague advice. Give specific price zones.
    4. **Risk Management**: Every setup MUST have an invalidation point (Stop Loss) and a reason.

    Modules to Analyze (Use Google Search):
    1. **Market Structure**: Price, Trend, Support/Resistance levels.
    2. **On-Chain Data**: ${symbol} Whale alerts, Exchange Netflow.
    3. **Sentiment**: Fear & Greed, Funding Rates.
    4. **News**: Top 3 recent stories impacting ${symbol}.

    **Output Requirement**:
    Strict JSON format. Structure:
    {
      "currentPrice": "$...",
      "priceChange24h": "+...%",
      "marketSentimentScore": 75,
      "marketSentimentLabel": "Greed", 
      
      "volatilityScore": 40,
      "buyingPressureScore": 60,
      "macroSentimentScore": 55,

      "predictedTrend": "Bullish" | "Bearish" | "Neutral", 
      "predictedTrendLabel": "Short trend description in ${langName}", 

      "keyIndicators": {
        "fundingRate": "0.0100%", 
        "openInterest": "$42B",
        "etfFlow": "+$150M", 
        "fearGreedTrend": "Rising"
      },

      "riskAssessment": {
        "volatilityRisk": 45,
        "sentimentRisk": 70, 
        "onChainRisk": 30,
        "macroRisk": 50,
        "leverageRisk": 65,
        "overallScore": 52,
        "riskLevel": "Moderate" 
      },

      "marketNarrative": "Detailed narrative specifically about ${symbol} in ${langName}...",

      "tradingSetup": {
        "signalType": "Long" | "Short" | "Neutral",
        "timeframe": "Scalp" | "Intraday" | "Swing", 
        "entryZone": "$95,200 - $95,500",
        "targets": ["$96,500", "$98,200"],
        "stopLoss": "$94,800",
        "invalidation": "Reason for SL (e.g. 4H Candle Close below EMA50)",
        "confidenceScore": 85,
        "riskRewardRatio": "1:3",
        "confluenceFactors": ["Bullish Divergence on RSI", "Whale Accumulation", "Key Support Bounce"]
      },

      "onChainAnalysis": {
        "whaleBehavior": "Accumulation" | "Distribution" | "Dormant", 
        "exchangeFlow": "Inflow" | "Outflow" | "Neutral", 
        "summary": "Summary of ${symbol} on-chain activity in ${langName}..."
      },

      "onChainEvents": [
        {
          "time": "2h ago",
          "event": "Description in ${langName}",
          "impact": "Bullish" | "Bearish",
          "interpretation": "Interpretation in ${langName}",
          "url": "https://..." 
        }
      ],

      "analysisSummary": "Summary paragraph in ${langName}...",
      "bullishFactors": ["Factor 1 in ${langName}", "Factor 2"],
      "bearishFactors": ["Factor 1 in ${langName}", "Factor 2"],
      "newsHighlights": [
        {"title": "Breaking News Title about ${symbol} in ${langName}", "source": "Source Name", "url": "https://..."}
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.2, // Lower temperature for more precise/systematic output
      },
    });

    const text = response.text || "{}";
    
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
    const jsonString = jsonMatch ? jsonMatch[1] : text;

    let parsedData: any;
    try {
      parsedData = JSON.parse(jsonString);
    } catch (e) {
      console.error("Failed to parse AI response as JSON", text);
      throw new Error("AI response was not valid JSON");
    }

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const groundingSources: GroundingSource[] = groundingChunks
      .map((chunk: any) => chunk.web ? { title: chunk.web.title, uri: chunk.web.uri } : null)
      .filter((item: any): item is GroundingSource => item !== null);

    return {
      ...parsedData,
      groundingSources,
      timestamp: new Date().toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { 
        timeZone: 'Asia/Shanghai', 
        hour12: false, 
        month: 'numeric', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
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
      Current Market Context JSON:
      ${JSON.stringify(currentContext)}

      User's Personal View/Strategy:
      "${userQuery}"

      Task:
      Act as a Ruthless Risk Manager. Analyze the User's View specifically against the provided Current Market Context.
      Output Language: ${langName} (All text fields must be in ${langName}).

      Output JSON format:
      {
        "userViewpoint": "Short summary of user view",
        "riskAssessment": {
          "level": "Risk Level string (e.g. 'High Risk' or localized like 'Hohes Risiko')",
          "score": 0-100, // Higher is riskier
          "explanation": "Why this view is risky or safe based on current data (in ${langName})"
        },
        "dataSupport": ["Point 1 in ${langName}", "Point 2"],
        "dataContradiction": ["Point 1 in ${langName}", "Point 2"],
        "whaleContext": "Specific comment on whale behavior (in ${langName})",
        "finalVerdict": "Strategic advice (in ${langName})"
      }
    `;

    try {
      const response = await ai.models.generateContent({
        model: modelId,
        contents: prompt,
        config: { temperature: 0.3 }
      });
      
      const text = response.text || "{}";
      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
      const jsonString = jsonMatch ? jsonMatch[1] : text;
      
      return JSON.parse(jsonString) as PersonalizedAnalysisResponse;
    } catch (e) {
      console.error("Personalized Analysis Error", e);
      throw e;
    }
};
