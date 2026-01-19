import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TradeEntry, UserSettings } from '../types';

export interface AIAnalysis {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  lastUpdated: number;
}

interface TradingState {
  settings: UserSettings;
  trades: TradeEntry[];
  aiAnalysis: AIAnalysis | null;
  
  // Actions
  setSettings: (settings: Partial<UserSettings>) => void;
  addTrade: (trade: Omit<TradeEntry, 'id' | 'createdAt'>) => void;
  updateTrade: (id: string, updates: Partial<TradeEntry>) => void;
  deleteTrade: (id: string) => void;
  setAIAnalysis: (analysis: AIAnalysis) => void;
  resetData: () => void;
  loadDemoData: () => void;
  
  // Helpers
  getBalance: () => number;
  getTotalPnL: () => number;
}

export const useTradingStore = create<TradingState>()(
  persist(
    (set, get) => ({
      settings: {
        initialCapital: 1000,
        currency: '€',
        apiKey: '', // La clé doit être configurée par l'utilisateur
      },
      trades: [],
      aiAnalysis: null,

      setSettings: (newSettings) => 
        set((state) => ({ settings: { ...state.settings, ...newSettings } })),

      addTrade: (tradeData) => 
        set((state) => ({
          trades: [
            {
              ...tradeData,
              id: crypto.randomUUID(),
              createdAt: Date.now(),
            },
            ...state.trades,
          ],
        })),

      updateTrade: (id, updates) =>
        set((state) => ({
          trades: state.trades.map((t) => 
            t.id === id ? { ...t, ...updates } : t
          ),
        })),

      deleteTrade: (id) =>
        set((state) => ({
          trades: state.trades.filter((t) => t.id !== id),
        })),

      setAIAnalysis: (analysis) => set({ aiAnalysis: analysis }),

      resetData: () => set({ trades: [], aiAnalysis: null }),

      loadDemoData: () => {
        const today = new Date();
        const demoTrades: TradeEntry[] = Array.from({ length: 10 }).map((_, i) => {
          const date = new Date(today);
          date.setDate(date.getDate() - (10 - i));
          return {
            id: crypto.randomUUID(),
            date: date.toISOString().split('T')[0],
            trades: Math.floor(Math.random() * 5) + 1,
            profit: Math.random() > 0.4 ? Math.floor(Math.random() * 200) + 50 : -Math.floor(Math.random() * 100) - 20,
            notes: i % 2 === 0 ? "Bonne exécution, respect du plan." : "Sortie un peu trop tôt.",
            createdAt: Date.now() - (10 - i) * 86400000
          };
        });
        set({ trades: demoTrades.reverse() });
      },

      getBalance: () => {
        const { settings, trades } = get();
        const totalPnL = trades.reduce((acc, t) => acc + t.profit, 0);
        return settings.initialCapital + totalPnL;
      },

      getTotalPnL: () => {
        const { trades } = get();
        return trades.reduce((acc, t) => acc + t.profit, 0);
      },
    }),
    {
      name: 'trading-journal-storage',
    }
  )
);
