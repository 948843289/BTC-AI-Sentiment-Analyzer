
import { MarketCandle } from "../types";

export const fetchMarketHistory = async (symbol: string = 'BTC'): Promise<MarketCandle[]> => {
  try {
    const cleanSymbol = symbol.trim().toUpperCase();
    // Reducing limit to 1440 (24 hours * 60 minutes) to stay well within API payload and rate limits
    const limit = 1440; 
    const response = await fetch(`https://min-api.cryptocompare.com/data/v2/histominute?fsym=${cleanSymbol}&tsym=USD&limit=${limit}`);
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const json = await response.json();
    
    if (json.Response === 'Success' && json.Data && json.Data.Data) {
      return json.Data.Data.map((item: any) => ({
        time: item.time,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
        volume: item.volumeto,
      }));
    } else if (json.Response === 'Error') {
        // Fallback for symbols that might not have minute data - try hourly
        const hourlyResponse = await fetch(`https://min-api.cryptocompare.com/data/v2/histohour?fsym=${cleanSymbol}&tsym=USD&limit=24`);
        const hourlyJson = await hourlyResponse.json();
        if (hourlyJson.Response === 'Success' && hourlyJson.Data && hourlyJson.Data.Data) {
            return hourlyJson.Data.Data.map((item: any) => ({
                time: item.time,
                open: item.open,
                high: item.high,
                low: item.low,
                close: item.close,
                volume: item.volumeto,
            }));
        }
        throw new Error(json.Message || 'Symbol not found or data unavailable');
    }
    throw new Error('Unexpected API response format');
  } catch (error) {
    console.error("Market Data API Error:", error);
    // Rethrow to allow App.tsx to handle the error state
    throw error;
  }
};
