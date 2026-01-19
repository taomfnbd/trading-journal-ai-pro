import type { RiskRecommendation } from '../types';

export const calculateRisk = (capital: number): RiskRecommendation => {
  // Petits comptes (< 1000)
  if (capital < 400) {
    return {
      totalLot: '0.01',
      tp1: '0.01',
      tp2: '-',
      tp3: '-',
      maxTrades: '4-5',
      tier: 'small',
      note: 'TP1 & TP2 seulement (si possible de split)'
    };
  }
  
  if (capital < 700) {
    return {
      totalLot: '0.01-0.015',
      tp1: '0.01',
      tp2: '0.005', // Si micro lots possibles
      tp3: '-',
      maxTrades: '4-5',
      tier: 'small'
    };
  }
  
  if (capital < 1000) {
    return {
      totalLot: '0.02',
      tp1: '0.01',
      tp2: '0.01',
      tp3: '-',
      maxTrades: '4-5',
      tier: 'small'
    };
  }

  // Comptes Moyens à Grands (>= 1000)
  // On définit les paliers exacts
  const tiers = [
    { cap: 10000, lot: '0.50', tp1: '0.20', tp2: '0.15', tp3: '0.15', max: '11-12' },
    { cap: 9000, lot: '0.45', tp1: '0.18', tp2: '0.135', tp3: '0.135', max: '11' },
    { cap: 8000, lot: '0.40', tp1: '0.16', tp2: '0.12', tp3: '0.12', max: '10-11' },
    { cap: 7000, lot: '0.35', tp1: '0.14', tp2: '0.105', tp3: '0.105', max: '8-10' },
    { cap: 6000, lot: '0.30', tp1: '0.12', tp2: '0.09', tp3: '0.09', max: '8-10' },
    { cap: 5000, lot: '0.25', tp1: '0.10', tp2: '0.075', tp3: '0.075', max: '8-10' },
    { cap: 4000, lot: '0.20', tp1: '0.08', tp2: '0.06', tp3: '0.06', max: '8' },
    { cap: 3000, lot: '0.15', tp1: '0.06', tp2: '0.045', tp3: '0.045', max: '7' },
    { cap: 2000, lot: '0.10', tp1: '0.04', tp2: '0.03', tp3: '0.03', max: '6-7' },
    { cap: 1000, lot: '0.05', tp1: '0.02', tp2: '0.015', tp3: '0.015', max: '6' },
  ];

  // Trouver le palier correspondant (le plus haut inférieur ou égal au capital)
  const tier = tiers.find(t => capital >= t.cap) || tiers[tiers.length - 1];

  return {
    totalLot: tier.lot,
    tp1: tier.tp1,
    tp2: tier.tp2,
    tp3: tier.tp3,
    maxTrades: tier.max,
    tier: capital >= 5000 ? 'large' : 'medium'
  };
};

export const getTierColor = (tier: string) => {
  switch (tier) {
    case 'small': return 'text-blue-400';
    case 'medium': return 'text-yellow-400';
    case 'large': return 'text-purple-400';
    default: return 'text-white';
  }
};
