import React from 'react';
import { useTradingStore } from '../../store/tradingStore';
import { calculateStats } from '../../utils/statistics';
import { formatCurrency, formatPercentage } from '../../utils/formatters';
import { Wallet, TrendingUp, BarChart2, Activity } from 'lucide-react';
import { clsx } from 'clsx';

interface StatCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon: any;
  trend?: 'up' | 'down' | 'neutral';
  color?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, subValue, icon: Icon, trend, color = 'blue' }) => {
  return (
    <div className="glass-card p-6 flex flex-col justify-between h-full group relative overflow-hidden">
      {/* Glow effect on hover */}
      <div className={clsx("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-300",
         color === 'blue' ? 'from-primary to-transparent' : 
         color === 'purple' ? 'from-ai to-transparent' :
         color === 'profit' ? 'from-profit to-transparent' :
         color === 'loss' ? 'from-loss to-transparent' : 'from-warning to-transparent'
      )} />

      <div className="flex justify-between items-start mb-4 relative z-10">
        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">{label}</p>
        <div className={clsx("p-2 rounded-lg bg-white/5",
          color === 'blue' ? "text-primary" : 
          color === 'purple' ? "text-ai" :
          color === 'profit' ? "text-profit" :
          color === 'loss' ? "text-loss" : "text-warning"
        )}>
          <Icon size={16} />
        </div>
      </div>
      
      <div className="relative z-10">
        <h3 className="text-3xl font-bold text-white tracking-tighter font-mono-nums mb-2">{value}</h3>
        
        {subValue && (
          <div className="flex items-center text-xs font-medium">
            <span className={clsx("px-1.5 py-0.5 rounded bg-white/5", 
              trend === 'up' ? "text-profit" : trend === 'down' ? "text-loss" : "text-gray-400"
            )}>
              {subValue}
            </span>
            <span className="text-gray-600 ml-2">vs capital</span>
          </div>
        )}
      </div>
    </div>
  );
};

export const StatsCards: React.FC = () => {
  const { trades, settings } = useTradingStore();
  const stats = calculateStats(trades, settings.initialCapital);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard 
        label="Balance Actuelle"
        value={formatCurrency(stats.currentBalance, settings.currency)}
        subValue={formatCurrency(stats.totalPnL, settings.currency)}
        trend={stats.totalPnL >= 0 ? 'up' : 'down'}
        icon={Wallet}
        color="blue"
      />
      
      <StatCard 
        label="Win Rate"
        value={`${stats.winRate.toFixed(1)}%`}
        subValue="Jours gagnants"
        icon={Activity}
        color={stats.winRate >= 50 ? 'profit' : 'loss'}
        trend={stats.winRate >= 50 ? 'up' : 'down'}
      />

      <StatCard 
        label="Profit Total"
        value={formatPercentage(stats.pnlPercentage)}
        subValue={formatCurrency(stats.avgProfitPerDay) + '/jour'}
        icon={TrendingUp}
        color="purple"
        trend={stats.pnlPercentage >= 0 ? 'up' : 'down'}
      />

      <StatCard 
        label="Activité"
        value={stats.totalTrades.toString()}
        subValue={`${stats.tradingDays} jours actifs`}
        icon={BarChart2}
        color="yellow"
      />
    </div>
  );
};
