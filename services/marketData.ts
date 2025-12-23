
import { MarketCandle } from "../types";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchMarketHistory = async (symbol: string = 'BTC', retries = 2): Promise<MarketCandle[]> => {
  const cleanSymbol = symbol.trim().toUpperCase();
  // Using 720 (12 hours of minute data) to reduce payload size and improve reliability in constrained environments
  const limit = 720; 
  const url = `https://min-api.cryptocompare.com/data/v2/histominute?fsym=${cleanSymbol}&tsym=USD&limit=${limit}`;

  for (let i = 0; i <= retries; i++) {
    try {
      const response = await fetch(url, { cache: 'no-cache' });
      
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
          // Fallback to hourly if minute fails
          const hourlyUrl = `https://min-api.cryptocompare.com/data/v2/histohour?fsym=${cleanSymbol}&tsym=USD&limit=24`;
          const hResponse = await fetch(hourlyUrl);
          const hJson = await hResponse.json();
          if (hJson.Response === 'Success' && hJson.Data?.Data) {
              return hJson.Data.Data.map((item: any) => ({
                  time: item.time,
                  open: item.open,
                  high: item.high,
                  low: item.low,
                  close: item.close,
                  volume: item.volumeto,
              }));
          }
          throw new Error(json.Message || 'Symbol not found');
      }
      throw new Error('Unexpected response format');
    } catch (error) {
      if (i === retries) {
        console.error("Market Data API Final Error:", error);
        throw error;
      }
      console.warn(`Market Data fetch failed, retrying (${i + 1}/${retries})...`);
      await sleep(1000 * (i + 1)); // Exponential backoff
    }
  }
  return [];
};
