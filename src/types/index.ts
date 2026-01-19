export interface TradeEntry {
  id: string;
  date: string; // YYYY-MM-DD
  trades: number;
  profit: number; // peut être négatif
  notes?: string;
  sentiment?: 'bullish' | 'bearish' | 'neutral';
  newsContext?: string; // ex: "FOMC", "NFP"
  createdAt: number; // timestamp
}

export interface UserSettings {
  initialCapital: number;
  currency: '€' | '$';
  apiKey?: string; // Pour l'IA (stockage local sécurisé basique)
}

export interface RiskRecommendation {
  totalLot: string;
  tp1: string;
  tp2: string;
  tp3: string;
  maxTrades: string;
  tier: 'small' | 'medium' | 'large';
  note?: string;
}

export type TimeFrame = 'daily' | 'weekly' | 'monthly';

export interface DailyStats {
  date: string;
  profit: number;
  trades: number;
  equity: number; // Solde à la fin de la journée
}
