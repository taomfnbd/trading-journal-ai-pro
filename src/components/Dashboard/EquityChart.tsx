import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ComposedChart } from 'recharts';
import { useTradingStore } from '../../store/tradingStore';
import { getChartData } from '../../utils/statistics';
import { formatCurrency } from '../../utils/formatters';

const CustomTooltip = ({ active, payload, label, currency }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#161b22] border border-gray-700 p-4 rounded shadow-2xl">
        <p className="text-gray-400 mb-2 text-xs">{data.fullDate}</p>
        <p className="font-bold text-white mb-1">
          Balance: <span className="text-blue-400">{formatCurrency(data.equity, currency)}</span>
        </p>
        <p className="font-bold text-white mb-1">
          P&L: <span className={data.profit >= 0 ? "text-green-400" : "text-red-400"}>
            {formatCurrency(data.profit, currency)}
          </span>
        </p>
        <p className="text-xs text-gray-500 mt-2">{data.trades} trades</p>
      </div>
    );
  }
  return null;
};

export const EquityChart: React.FC = () => {
  const { trades, settings } = useTradingStore();
  const data = getChartData(trades, settings.initialCapital);
  const [timeRange, setTimeRange] = useState<'all' | 'month' | 'week'>('all');

  const filteredData = data.slice(timeRange === 'week' ? -7 : timeRange === 'month' ? -30 : 0);

  if (data.length === 0) {
    return (
      <div className="glass-panel p-6 flex flex-col items-center justify-center h-[400px] text-gray-500">
        <p>Aucune donnée de trading disponible</p>
        <p className="text-sm">Ajoutez votre premier trade pour voir le graphique</p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white">Courbe d'Équité</h3>
        <div className="flex space-x-1 bg-[#0d1117] p-1 rounded-lg border border-white/5">
          {(['week', 'month', 'all'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                timeRange === range ? 'bg-primary/20 text-primary' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {range === 'week' ? '7J' : range === 'month' ? '30J' : 'Tout'}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[400px] w-full min-h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={filteredData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              stroke="#4b5563" 
              fontSize={10} 
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis 
              yAxisId="left" 
              stroke="#4b5563" 
              fontSize={10} 
              tickFormatter={(value) => `${value}`}
              axisLine={false}
              tickLine={false}
              domain={['auto', 'auto']}
              dx={-10}
            />
            <Tooltip 
              content={<CustomTooltip currency={settings.currency} />} 
              cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
            />
            
            <Area 
              type="monotone" 
              dataKey="equity" 
              stroke="#8b5cf6" 
              fillOpacity={1} 
              fill="url(#colorEquity)" 
              strokeWidth={2}
              activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
