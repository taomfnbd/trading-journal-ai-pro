import React from 'react';
import { useTradingStore } from '../../store/tradingStore';
import { getDaysInMonth, startOfMonth, format, isSameDay, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { clsx } from 'clsx';

export const PnLCalendar: React.FC = () => {
  const { trades } = useTradingStore();
  const today = new Date();
  const daysInMonth = getDaysInMonth(today);
  const startDay = startOfMonth(today).getDay(); // 0 = Sunday

  // Générer les jours du mois
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), i + 1);
    return date;
  });

  // Grouper les trades par jour
  const tradesByDay = trades.reduce((acc, trade) => {
    const dateStr = trade.date; // YYYY-MM-DD
    if (!acc[dateStr]) acc[dateStr] = { profit: 0, count: 0 };
    acc[dateStr].profit += trade.profit;
    acc[dateStr].count += trade.trades;
    return acc;
  }, {} as Record<string, { profit: number, count: number }>);

  // Ajuster pour commencer le calendrier au bon jour de la semaine (Lundi = 1)
  const emptyDays = Array.from({ length: (startDay === 0 ? 6 : startDay - 1) }, (_, i) => i);

  return (
    <div className="glass-panel p-6">
      <h3 className="text-lg font-bold text-white mb-4">Calendrier PnL - {format(today, 'MMMM yyyy', { locale: fr })}</h3>
      
      <div className="grid grid-cols-7 gap-2">
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
          <div key={d} className="text-center text-xs text-gray-500 font-medium py-2">{d}</div>
        ))}

        {emptyDays.map(d => <div key={`empty-${d}`} className="aspect-square" />)}

        {days.map(date => {
          const dateStr = format(date, 'yyyy-MM-dd');
          const dayData = tradesByDay[dateStr];
          const isProfit = dayData?.profit > 0;
          const isLoss = dayData?.profit < 0;
          const isNeutral = dayData?.profit === 0;

          return (
            <div 
              key={dateStr} 
              className={clsx(
                "aspect-square rounded-lg flex flex-col items-center justify-center text-xs border border-white/5 transition-all hover:scale-105 cursor-pointer relative group",
                dayData 
                  ? (isProfit ? "bg-profit/20 border-profit/30" : isLoss ? "bg-loss/20 border-loss/30" : "bg-gray-700/20")
                  : "bg-surfaceLight"
              )}
            >
              <span className="text-gray-400 mb-1">{date.getDate()}</span>
              {dayData && (
                <span className={clsx("font-bold font-mono-nums", isProfit ? "text-profit" : isLoss ? "text-loss" : "text-gray-400")}>
                  {dayData.profit > 0 ? '+' : ''}{Math.round(dayData.profit)}
                </span>
              )}
              
              {/* Tooltip */}
              {dayData && (
                <div className="absolute bottom-full mb-2 hidden group-hover:block z-20 bg-surface border border-white/10 p-2 rounded text-xs whitespace-nowrap shadow-xl">
                  <p className="font-bold">{dayData.count} trades</p>
                  <p className={isProfit ? "text-profit" : "text-loss"}>{dayData.profit.toFixed(2)} €</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
