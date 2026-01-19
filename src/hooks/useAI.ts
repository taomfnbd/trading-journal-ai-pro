import { useState } from 'react';
import OpenAI from 'openai';
import { useTradingStore } from '../store/tradingStore';
import { calculateStats, getAdvancedStats } from '../utils/statistics';
import { calculateRisk } from '../utils/riskManagement';

export const useAI = () => {
  const { trades, settings, setSettings } = useTradingStore();
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (userMessage: string) => {
    if (!settings.apiKey) {
      setError("Clé API manquante. Veuillez configurer votre clé API OpenAI.");
      return;
    }

    setIsLoading(true);
    setError(null);

    // Préparation du contexte
    const stats = calculateStats(trades, settings.initialCapital);
    const risk = calculateRisk(stats.currentBalance);
    const recentHistory = trades
      .slice(0, 5)
      .map(t => `${t.date}: ${t.trades} trades, P&L ${t.profit}€, Notes: ${t.notes || 'N/A'}`)
      .join('\n');

    const systemPrompt = `
Tu es un assistant expert en trading Forex et CFD. Tu aides le trader à améliorer ses performances et respecter son risk management.

CONTEXTE DU TRADER:
- Capital initial: €${settings.initialCapital}
- Balance actuelle: €${stats.currentBalance.toFixed(2)}
- Gain/Perte total: €${stats.totalPnL.toFixed(2)} (${stats.pnlPercentage.toFixed(2)}%)
- Nombre total de trades: ${stats.totalTrades}
- Jours de trading: ${stats.tradingDays}
- Win rate: ${stats.winRate.toFixed(1)}%
- Taille de lot recommandée: ${risk.totalLot}
- Max trades/jour recommandé: ${risk.maxTrades}

RÈGLES DE RISK MANAGEMENT À RESPECTER:
1. Taille de lot selon le capital (voir grille)
2. Ne pas dépasser le nombre max de trades/jour
3. Stratégie Pip Locking: TP1 atteint → SL au Break-Even
4. Petits comptes (€100-€900): TP1 & TP2 seulement
5. Comptes moyens/grands (€1000+): TP1, TP2, TP3 optionnel

HISTORIQUE RÉCENT (5 derniers jours):
${recentHistory}

Tu dois:
- Analyser les performances du trader
- Identifier les patterns (bons et mauvais jours)
- Donner des conseils concrets et actionnables
- Rappeler les règles de risk management si nécessaire
- Encourager la discipline et la consistance
- Répondre en français de manière concise et pratique
    `;

    try {
      const openai = new OpenAI({
        apiKey: settings.apiKey,
        dangerouslyAllowBrowser: true 
      });

      const newHistory = [...messages, { role: 'user', content: userMessage }];
      setMessages(newHistory);

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Le modèle le plus performant actuel
        messages: [
          { role: "system", content: systemPrompt },
          ...newHistory.map(m => ({ role: m.role, content: m.content }))
        ],
      });

      const assistantMessage = response.choices[0].message.content;
      setMessages([...newHistory, { role: 'assistant', content: assistantMessage }]);
    } catch (err: any) {
      console.error('AI Error:', err);
      setError(err.message || "Une erreur est survenue avec l'IA.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => setMessages([]);

  const generateDailyAnalysis = async (): Promise<string | null> => {
    if (!settings.apiKey) return null;

    const stats = calculateStats(trades, settings.initialCapital);
    const advancedStats = getAdvancedStats(trades);
    const risk = calculateRisk(stats.currentBalance);
    const recentHistory = trades.slice(0, 10).map(t => 
      `${t.date}: ${t.trades} trades, P&L ${t.profit}€${t.sentiment ? `, Sentiment: ${t.sentiment}` : ''}${t.newsContext ? `, News: ${t.newsContext}` : ''}`
    ).join('\n');

    const prompt = `
    Tu es une IA de trading haute fréquence d'élite. Analyse ces données pour transformer le trader en machine de guerre.
    
    STATS GLOBALES :
    - Winrate: ${stats.winRate.toFixed(1)}%
    - PnL Total: ${stats.totalPnL}€
    - Balance: ${stats.currentBalance}€

    STATS AVANCÉES :
    - Meilleur jour de la semaine : ${advancedStats.bestDay}
    - Pire jour de la semaine : ${advancedStats.worstDay}
    - PnL par jour : ${JSON.stringify(advancedStats.dayStats)}

    HISTORIQUE RÉCENT :
    ${recentHistory}

    TA MISSION :
    Identifie les fuites de performance et les zones de génie. Donne des conseils précis basés sur les jours de trading.

    Réponds SEULEMENT au format JSON suivant sans markdown :
    {
      "score": (note sur 10 objective),
      "summary": "Phrase d'impact sur la performance actuelle",
      "strengths": ["point fort spécifique (ex: Très bon le Mardi)", "autre point fort"],
      "weaknesses": ["point faible spécifique (ex: Stop loss non respecté le Vendredi)", "autre point faible"]
    }
    `;

    try {
      const openai = new OpenAI({ apiKey: settings.apiKey, dangerouslyAllowBrowser: true });
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      });
      return response.choices[0].message.content;
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  return {
    messages,
    sendMessage,
    generateDailyAnalysis,
    isLoading,
    error,
    clearHistory,
    hasKey: !!settings.apiKey,
    setApiKey: (key: string) => setSettings({ apiKey: key })
  };
};
