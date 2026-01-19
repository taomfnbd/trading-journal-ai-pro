import React from 'react';
import { useTradingStore } from '../../store/tradingStore';
import { generateLocalInsights, type LocalInsight } from '../../utils/insightsGenerator';
import { Sparkles, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';

export const LiveInsights: React.FC = () => {
  const { trades, settings } = useTradingStore();
  const insights = generateLocalInsights(trades, settings.initialCapital);

  const typeStyles: Record<LocalInsight['type'], string> = {
    success: 'bg-profit/10 border-profit/30 text-profit',
    warning: 'bg-warning/10 border-warning/30 text-warning',
    danger: 'bg-loss/10 border-loss/30 text-loss',
    info: 'bg-primary/10 border-primary/30 text-primary'
  };

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-ai/10 rounded-lg text-ai border border-ai/20">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Insights Live</h3>
            <p className="text-xs text-gray-500">Analyse en temps réel</p>
          </div>
        </div>
        <span className="flex items-center gap-1 text-xs text-gray-500">
          <RefreshCw size={12} className="animate-spin-slow" />
          Auto
        </span>
      </div>

      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 scrollbar-thin">
        {insights.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-6">
            Ajoute des trades pour voir les insights
          </p>
        ) : (
          insights.map((insight) => (
            <div
              key={insight.id}
              className={clsx(
                "p-3 rounded-xl border transition-all hover:scale-[1.02]",
                typeStyles[insight.type]
              )}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">{insight.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-white">{insight.title}</p>
                  <p className="text-xs opacity-80 mt-1 leading-relaxed">{insight.message}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
