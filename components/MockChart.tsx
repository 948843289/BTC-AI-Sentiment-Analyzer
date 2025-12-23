
import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MarketCandle, Language } from '../types';
import { translations } from '../translations';

interface MockChartProps {
  currentPriceStr?: string;
  priceChangePercent?: string;
  data?: MarketCandle[];
  lang: Language;
}

export const MockChart: React.FC<MockChartProps> = ({ priceChangePercent, data: rawData, lang }) => {
  const t = translations[lang];

  const chartData = useMemo(() => {
    if (!rawData || rawData.length < 24) return [];

    const recent = rawData.slice(-24);
    
    return recent.map(item => {
      const d = new Date(item.time * 1000);
      const timeStr = d.toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-US', { 
        timeZone: 'Asia/Shanghai', 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      });

      const fullDate = d.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { 
          timeZone: 'Asia/Shanghai',
          month: 'short', 
          day: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false
      }) + ` ${t.beijingTime}`;

      return {
        time: timeStr,
        price: item.close,
        fullDate: fullDate
      };
    });
  }, [rawData, lang, t.beijingTime]);

  if (!chartData || chartData.length === 0) {
     return <div className="h-64 w-full mt-4 flex items-center justify-center text-slate-500 text-xs">{t.fetchingRealtime}</div>;
  }

  const prices = chartData.map(d => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const range = maxPrice - minPrice;
  
  const yDomain = [minPrice - (range * 0.1), maxPrice + (range * 0.1)];
  
  const startPrice = prices[0];
  const endPrice = prices[prices.length - 1];
  const isPositive = endPrice >= startPrice;
  
  const strokeColor = isPositive ? '#22c55e' : '#ef4444'; 
  const gradientColor = isPositive ? '#22c55e' : '#ef4444';

  const formatTooltipPrice = (value: number) => {
    if (value === 0) return '0.00';
    if (value < 0.000001) return value.toFixed(10);
    if (value < 0.0001) return value.toFixed(8);
    if (value < 0.01) return value.toFixed(6);
    if (value < 1) return value.toFixed(4);
    return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="h-64 w-full mt-4 select-none">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorPriceReal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={gradientColor} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={gradientColor} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.4} />
          <XAxis 
            dataKey="time" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 11 }}
            minTickGap={35}
            interval="preserveStartEnd"
          />
          <YAxis 
            domain={yDomain} 
            hide={true} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
            itemStyle={{ color: '#e2e8f0', fontWeight: 'bold' }}
            cursor={{ stroke: '#64748b', strokeWidth: 1, strokeDasharray: '4 4' }}
            formatter={(value: number) => [`$${formatTooltipPrice(value)}`, t.price]}
            labelFormatter={(label, payload) => {
                if (payload && payload.length > 0) {
                    return payload[0].payload.fullDate;
                }
                return label;
            }}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={strokeColor} 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorPriceReal)"
            animationDuration={1500}
            animationEasing="ease-in-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
