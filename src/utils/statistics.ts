import type { TradeEntry, DailyStats } from '../types';
import { format, parseISO, startOfDay, isSameDay, getDay } from 'date-fns';

export const calculateStats = (trades: TradeEntry[], initialCapital: number) => {
  const totalTrades = trades.reduce((acc, t) => acc + t.trades, 0);
  const tradingDays = new Set(trades.map(t => t.date)).size;
  const totalPnL = trades.reduce((acc, t) => acc + t.profit, 0);
  
  // Win rate basé sur les JOURS (selon la demande: % de jours positifs)
  const winningDays = trades.filter(t => t.profit > 0).length;
  const winRate = tradingDays > 0 ? (winningDays / tradingDays) * 100 : 0;
  
  const avgProfitPerDay = tradingDays > 0 ? totalPnL / tradingDays : 0;
  const currentBalance = initialCapital + totalPnL;
  const pnlPercentage = (totalPnL / initialCapital) * 100;

  return {
    totalTrades,
    tradingDays,
    totalPnL,
    winRate,
    avgProfitPerDay,
    currentBalance,
    pnlPercentage
  };
};

export const getChartData = (trades: TradeEntry[], initialCapital: number): DailyStats[] => {
  const sortedTrades = [...trades].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let runningBalance = initialCapital;

  return sortedTrades.map(trade => {
    runningBalance += trade.profit;
    return {
      date: format(parseISO(trade.date), 'dd/MM'),
      fullDate: trade.date,
      profit: trade.profit,
      trades: trade.trades,
      equity: runningBalance
    };
  });
};

export const getAdvancedStats = (trades: TradeEntry[]) => {
  // Stats par jour de la semaine (0 = Dimanche, 1 = Lundi...)
  const dayStats: Record<number, { profit: number, count: number, wins: number }> = {};
  
  trades.forEach(t => {
    const day = getDay(parseISO(t.date));
    if (!dayStats[day]) dayStats[day] = { profit: 0, count: 0, wins: 0 };
    dayStats[day].profit += t.profit;
    dayStats[day].count += 1;
    if (t.profit > 0) dayStats[day].wins += 1;
  });

  const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  
  let bestDay = { day: '', profit: -Infinity };
  let worstDay = { day: '', profit: Infinity };

  Object.entries(dayStats).forEach(([dayIndex, stats]) => {
    if (stats.profit > bestDay.profit) bestDay = { day: days[parseInt(dayIndex)], profit: stats.profit };
    if (stats.profit < worstDay.profit) worstDay = { day: days[parseInt(dayIndex)], profit: stats.profit };
  });

  return {
    dayStats: Object.entries(dayStats).map(([d, s]) => ({
      day: days[parseInt(d)],
      profit: s.profit,
      winRate: (s.wins / s.count) * 100
    })),
    bestDay: bestDay.profit !== -Infinity ? bestDay.day : 'N/A',
    worstDay: worstDay.profit !== Infinity ? worstDay.day : 'N/A'
  };
};
