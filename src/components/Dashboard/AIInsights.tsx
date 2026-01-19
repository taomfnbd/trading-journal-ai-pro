import React, { useEffect } from 'react';
import { useTradingStore } from '../../store/tradingStore';
import { useAI } from '../../hooks/useAI';
import { Brain, TrendingUp, AlertTriangle, CheckCircle, Loader } from 'lucide-react';
import { clsx } from 'clsx';

export const AIInsights: React.FC = () => {
  const { aiAnalysis, setAIAnalysis, trades } = useTradingStore();
  const { generateDailyAnalysis } = useAI();
  const [loading, setLoading] = React.useState(false);

  useEffect(() => {
    const checkAnalysis = async () => {
      // Si pas d'analyse ou analyse de plus de 24h ou analyse vide
      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1000;
      
      if (!aiAnalysis || (now - aiAnalysis.lastUpdated > oneDay)) {
        if (trades.length > 0) {
          setLoading(true);
          const result = await generateDailyAnalysis();
          if (result) {
            try {
              const parsed = JSON.parse(result);
              setAIAnalysis({ ...parsed, lastUpdated: now });
            } catch (e) {
              console.error("Failed to parse AI analysis", e);
            }
          }
          setLoading(false);
        }
      }
    };
    checkAnalysis();
  }, [trades.length]); // Dépendance aux trades pour mettre à jour si nouveaux trades

  if (loading) {
    return (
      <div className="glass-panel p-6 flex items-center justify-center h-full min-h-[300px]">
        <div className="flex flex-col items-center text-ai animate-pulse">
          <Brain size={48} className="mb-4" />
          <p>Analyse de vos performances en cours...</p>
        </div>
      </div>
    );
  }

  if (!aiAnalysis) {
    return (
      <div className="glass-panel p-6 flex flex-col items-center justify-center h-full min-h-[300px] text-gray-500">
        <p>Commencez à trader pour recevoir votre analyse IA quotidienne.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-ai/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

      <div className="flex items-center space-x-3 mb-6 relative z-10">
        <div className="p-2 bg-ai/10 rounded-lg text-ai border border-ai/20">
          <Brain size={24} />
        </div>
        <h3 className="text-xl font-bold text-white">Daily Performance Review</h3>
        <span className="text-xs text-gray-500 ml-auto">
          Mis à jour : {new Date(aiAnalysis.lastUpdated).toLocaleDateString()}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        {/* Score Card */}
        <div className="md:col-span-1 flex flex-col items-center justify-center bg-surface-light/50 rounded-xl p-6 border border-white/5">
          <div className="relative w-32 h-32 flex items-center justify-center mb-4">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-800" />
              <circle 
                cx="64" 
                cy="64" 
                r="56" 
                stroke="currentColor" 
                strokeWidth="8" 
                fill="transparent" 
                className={clsx(
                  aiAnalysis.score >= 8 ? "text-profit" : aiAnalysis.score >= 5 ? "text-warning" : "text-loss"
                )}
                strokeDasharray={351}
                strokeDashoffset={351 - (351 * aiAnalysis.score) / 10}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-white">{aiAnalysis.score}</span>
              <span className="text-xs text-gray-400 uppercase">Score / 10</span>
            </div>
          </div>
          <p className="text-center text-sm text-gray-300 italic">"{aiAnalysis.summary}"</p>
        </div>

        {/* Details */}
        <div className="md:col-span-2 space-y-6">
          <div>
            <h4 className="flex items-center text-profit font-bold mb-3 text-sm uppercase tracking-wide">
              <TrendingUp size={16} className="mr-2" /> Points Forts
            </h4>
            <div className="space-y-2">
              {aiAnalysis.strengths.map((s, i) => (
                <div key={i} className="flex items-start bg-profit/5 border border-profit/10 p-3 rounded-lg">
                  <CheckCircle size={16} className="text-profit mt-0.5 mr-3 shrink-0" />
                  <p className="text-sm text-gray-200">{s}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="flex items-center text-loss font-bold mb-3 text-sm uppercase tracking-wide">
              <AlertTriangle size={16} className="mr-2" /> Points d'Amélioration
            </h4>
            <div className="space-y-2">
              {aiAnalysis.weaknesses.map((w, i) => (
                <div key={i} className="flex items-start bg-loss/5 border border-loss/10 p-3 rounded-lg">
                  <AlertTriangle size={16} className="text-loss mt-0.5 mr-3 shrink-0" />
                  <p className="text-sm text-gray-200">{w}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
