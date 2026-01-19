import type { TradeEntry } from '../types';
import { calculateStats, getAdvancedStats } from './statistics';

export interface LocalInsight {
  id: string;
  type: 'success' | 'warning' | 'danger' | 'info';
  icon: string;
  title: string;
  message: string;
  priority: number; // 1 = urgent, 2 = important, 3 = info
}

function calculateStreaks(trades: TradeEntry[]) {
  const sorted = [...trades].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  
  let currentStreak = { type: 'none' as 'win' | 'loss' | 'none', count: 0 };
  let maxWinStreak = 0;
  let maxLoseStreak = 0;
  let tempWin = 0;
  let tempLose = 0;
  
  sorted.forEach((trade, i) => {
    if (trade.profit > 0) {
      tempWin++;
      tempLose = 0;
      maxWinStreak = Math.max(maxWinStreak, tempWin);
      if (i === 0) currentStreak = { type: 'win', count: tempWin };
    } else if (trade.profit < 0) {
      tempLose++;
      tempWin = 0;
      maxLoseStreak = Math.max(maxLoseStreak, tempLose);
      if (i === 0) currentStreak = { type: 'loss', count: tempLose };
    }
  });

  // Recalculer le streak actuel correctement depuis le début (récent)
  currentStreak = { type: 'none', count: 0 };
  for (const trade of sorted) {
    const tradeType = trade.profit > 0 ? 'win' : trade.profit < 0 ? 'loss' : 'none';
    if (currentStreak.type === 'none') {
      currentStreak = { type: tradeType, count: 1 };
    } else if (currentStreak.type === tradeType) {
      currentStreak.count++;
    } else {
      break;
    }
  }
  
  return { currentStreak, maxWinStreak, maxLoseStreak };
}

function calculateProfitFactor(trades: TradeEntry[]): number | null {
  const gains = trades.filter(t => t.profit > 0).reduce((sum, t) => sum + t.profit, 0);
  const losses = Math.abs(trades.filter(t => t.profit < 0).reduce((sum, t) => sum + t.profit, 0));
  
  if (losses === 0) return gains > 0 ? Infinity : null;
  return gains / losses;
}

function calculateCurrentMonthPnL(trades: TradeEntry[]): number {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  return trades
    .filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, t) => sum + t.profit, 0);
}

export function generateLocalInsights(
  trades: TradeEntry[], 
  initialCapital: number
): LocalInsight[] {
  const insights: LocalInsight[] = [];
  const stats = calculateStats(trades, initialCapital);
  const advanced = getAdvancedStats(trades);
  
  if (trades.length === 0) return [];

  // 1. PERFORMANCE GLOBALE
  if (stats.pnlPercentage > 10) {
    insights.push({
      id: 'perf-excellent',
      type: 'success',
      icon: '🚀',
      title: 'Performance exceptionnelle',
      message: `+${stats.pnlPercentage.toFixed(1)}% de gain total. Tu es sur la bonne voie!`,
      priority: 1
    });
  } else if (stats.pnlPercentage < -10) {
    insights.push({
      id: 'perf-danger',
      type: 'danger',
      icon: '🚨',
      title: 'Drawdown critique',
      message: `${stats.pnlPercentage.toFixed(1)}% de perte. Réduis immédiatement ta taille de position et fais une pause.`,
      priority: 1
    });
  } else if (stats.pnlPercentage < -5) {
    insights.push({
      id: 'perf-warning',
      type: 'warning',
      icon: '⚠️',
      title: 'Attention au drawdown',
      message: `${stats.pnlPercentage.toFixed(1)}% de perte. Revois ta stratégie et ton money management.`,
      priority: 1
    });
  }

  // 2. WIN RATE ANALYSIS
  if (stats.winRate >= 70) {
    insights.push({
      id: 'winrate-excellent',
      type: 'success',
      icon: '🎯',
      title: 'Win rate exceptionnel',
      message: `${stats.winRate.toFixed(0)}% de jours gagnants. Excellente consistance!`,
      priority: 2
    });
  } else if (stats.winRate < 40 && trades.length >= 5) {
    insights.push({
      id: 'winrate-low',
      type: 'warning',
      icon: '📉',
      title: 'Win rate à améliorer',
      message: `Seulement ${stats.winRate.toFixed(0)}% de jours gagnants. Analyse tes setups perdants.`,
      priority: 2
    });
  }

  // 3. STREAK DETECTION
  const { currentStreak } = calculateStreaks(trades);
  
  if (currentStreak.type === 'loss' && currentStreak.count >= 3) {
    insights.push({
      id: 'streak-losing',
      type: 'danger',
      icon: '🛑',
      title: 'Série de pertes en cours',
      message: `${currentStreak.count} jours consécutifs en perte. STOP! Prends une pause et analyse tes erreurs.`,
      priority: 1
    });
  } else if (currentStreak.type === 'win' && currentStreak.count >= 3) {
    insights.push({
      id: 'streak-winning',
      type: 'info',
      icon: '🔥',
      title: 'Tu es en feu!',
      message: `${currentStreak.count} jours gagnants d'affilée. Attention à l'overconfidence, reste discipliné.`,
      priority: 2
    });
  }

  // 4. OVERTRADING CHECK
  const avgTradesPerDay = stats.totalTrades / Math.max(stats.tradingDays, 1);
  if (avgTradesPerDay > 8) {
    insights.push({
      id: 'overtrading',
      type: 'warning',
      icon: '⚡',
      title: 'Overtrading détecté',
      message: `${avgTradesPerDay.toFixed(1)} trades/jour en moyenne. Qualité > Quantité. Moins de trades, mieux sélectionnés.`,
      priority: 2
    });
  }

  // 5. MEILLEUR/PIRE JOUR DE LA SEMAINE
  if (advanced.bestDay !== 'N/A') {
    insights.push({
      id: 'best-day',
      type: 'info',
      icon: '📅',
      title: `Ton meilleur jour: ${advanced.bestDay}`,
      message: `Tu performes mieux le ${advanced.bestDay}. Concentre-toi sur ce jour pour maximiser tes gains.`,
      priority: 3
    });
  }
  
  if (advanced.worstDay !== 'N/A' && advanced.worstDay !== advanced.bestDay) {
    insights.push({
      id: 'worst-day',
      type: 'warning',
      icon: '📆',
      title: `Attention le ${advanced.worstDay}`,
      message: `Le ${advanced.worstDay} est ton pire jour. Envisage de réduire ta taille de lot ou de ne pas trader ce jour.`,
      priority: 3
    });
  }

  // 6. PROFIT FACTOR
  const profitFactor = calculateProfitFactor(trades);
  if (profitFactor !== null) {
    if (profitFactor < 1) {
      insights.push({
        id: 'pf-negative',
        type: 'danger',
        icon: '💸',
        title: 'Profit Factor < 1',
        message: `Tes pertes dépassent tes gains. Urgence: améliore ton ratio Risk/Reward.`,
        priority: 1
      });
    } else if (profitFactor >= 2) {
      insights.push({
        id: 'pf-excellent',
        type: 'success',
        icon: '💎',
        title: 'Excellent Profit Factor',
        message: `PF de ${profitFactor.toFixed(2)}. Tu gagnes ${profitFactor.toFixed(1)}x plus que tu ne perds.`,
        priority: 2
      });
    }
  }

  // 7. TENDANCE RÉCENTE (7 derniers jours)
  const recentTrades = trades.slice(0, 7);
  if (recentTrades.length >= 3) {
    const recentPnL = recentTrades.reduce((sum, t) => sum + t.profit, 0);
    const trend = recentPnL >= 0 ? 'up' : 'down';
    insights.push({
      id: 'recent-trend',
      type: trend === 'up' ? 'success' : 'warning',
      icon: trend === 'up' ? '📈' : '📉',
      title: trend === 'up' ? 'Tendance positive' : 'Tendance négative',
      message: `${trend === 'up' ? '+' : ''}${recentPnL.toFixed(0)}€ sur les ${recentTrades.length} derniers jours.`,
      priority: 2
    });
  }

  // 8. OBJECTIF MENSUEL (10% du capital)
  const monthlyTarget = initialCapital * 0.10;
  const currentMonthPnL = calculateCurrentMonthPnL(trades);
  const progress = (currentMonthPnL / monthlyTarget) * 100;
  
  insights.push({
    id: 'monthly-goal',
    type: progress >= 100 ? 'success' : progress >= 50 ? 'info' : 'warning',
    icon: '🎯',
    title: `Objectif mensuel: ${progress.toFixed(0)}%`,
    message: `${currentMonthPnL.toFixed(0)}€ / ${monthlyTarget.toFixed(0)}€ (objectif 10% du capital)`,
    priority: 3
  });

  // 9. CONSEIL DU JOUR BASÉ SUR LE CONTEXTE
  const todayTrade = trades.find(t => t.date === new Date().toISOString().split('T')[0]);
  if (!todayTrade) {
    insights.push({
      id: 'no-trade-today',
      type: 'info',
      icon: '💡',
      title: 'Pas encore de trade aujourd\'hui',
      message: `N'oublie pas: mieux vaut rater une opportunité que forcer un trade.`,
      priority: 3
    });
  }

  // Trier par priorité
  return insights.sort((a, b) => a.priority - b.priority);
}
