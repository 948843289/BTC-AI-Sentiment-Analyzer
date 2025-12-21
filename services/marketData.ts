
import { MarketCandle } from "../types";

export const fetchMarketHistory = async (symbol: string = 'BTC'): Promise<MarketCandle[]> => {
  try {
    // UPDATED: CryptoCompare API has a strict limit of 2000 data points per request for free tier.
    // 2000 minutes is approx 33.3 hours. This is sufficient for 5M and 15M strategies 
    // and provides "recent" 1H context.
    // Attempting 10080 (7 days) causes "limit is larger than max value" error.
    const limit = 2000; 
    const response = await fetch(`https://min-api.cryptocompare.com/data/v2/histominute?fsym=${symbol}&tsym=USD&limit=${limit}`);
    const json = await response.json();
    
    if (json.Response === 'Success' && json.Data && json.Data.Data) {
      return json.Data.Data.map((item: any) => ({
        time: item.time, // Already in seconds (Unix timestamp)
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
        volume: item.volumeto, // Use quote volume (USD volume)
      }));
    }
    throw new Error(json.Message || 'Failed to fetch market data');
  } catch (error) {
    console.error("Market Data API Error:", error);
    return [];
  }
};
