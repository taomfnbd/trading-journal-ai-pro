import React from 'react';
import { useTradingStore } from '../../store/tradingStore';
import { getAdvancedStats } from '../../utils/statistics';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Calendar } from 'lucide-react';

export const WeeklyAIStats: React.FC = () => {
  const { trades } = useTradingStore();
  const stats = getAdvancedStats(trades);

  // Préparer les données pour le graphique (les jours sont déjà triés 0-6 dans stats.dayStats si on veut, mais getAdvancedStats renvoie un tableau d'objets)
  // On va s'assurer de l'ordre : Lun -> Dim
  const daysOrder = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const chartData = daysOrder.map(day => {
    const found = stats.dayStats.find(s => s.day === day);
    return found || { day, profit: 0, winRate: 0 };
  });

  return (
    <div className="glass-panel p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-primary/10 rounded-lg text-primary border border-primary/20">
          <Calendar size={20} />
        </div>
        <h3 className="text-lg font-bold text-white">Performance Hebdomadaire</h3>
      </div>

      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis 
              dataKey="day" 
              stroke="#6b7280" 
              fontSize={10} 
              tickLine={false} 
              axisLine={false}
              tickFormatter={(val) => val.substring(0, 3)} // Lun, Mar...
            />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', borderRadius: '8px' }}
              itemStyle={{ color: '#fff' }}
            />
            <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? '#238636' : '#da3633'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
        <div className="bg-surface-light p-3 rounded-lg border border-border">
          <span className="text-gray-400 block mb-1">Meilleur Jour</span>
          <span className="text-profit font-bold text-sm">{stats.bestDay}</span>
        </div>
        <div className="bg-surface-light p-3 rounded-lg border border-border">
          <span className="text-gray-400 block mb-1">Pire Jour</span>
          <span className="text-loss font-bold text-sm">{stats.worstDay}</span>
        </div>
      </div>
    </div>
  );
};
