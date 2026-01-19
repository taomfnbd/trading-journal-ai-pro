import React, { useState } from 'react';
import { useTradingStore } from '../../store/tradingStore';
import { calculateRisk } from '../../utils/riskManagement';
import { PlusCircle, AlertCircle, Save, Calendar, BarChart2, DollarSign, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';

export const EntryForm: React.FC = () => {
  const { addTrade, getBalance, trades } = useTradingStore();
  const balance = getBalance();
  const risk = calculateRisk(balance);
  
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [tradesCount, setTradesCount] = useState('');
  const [profit, setProfit] = useState('');
  const [notes, setNotes] = useState('');
  const [sentiment, setSentiment] = useState<'bullish' | 'bearish' | 'neutral'>('neutral');
  const [newsContext, setNewsContext] = useState('');
  const [error, setError] = useState('');

  const maxTradesRecommended = parseInt(risk.maxTrades.split('-').pop() || '0');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const tradesNum = parseInt(tradesCount);
    const profitNum = parseFloat(profit);

    if (isNaN(tradesNum) || tradesNum <= 0) {
      setError('Le nombre de trades doit être valide');
      return;
    }

    if (isNaN(profitNum)) {
      setError('Le profit/perte doit être un nombre valide');
      return;
    }

    const existingEntry = trades.find(t => t.date === date);
    if (existingEntry) {
      setError('Une entrée existe déjà pour cette date.');
      return;
    }

    addTrade({
      date,
      trades: tradesNum,
      profit: profitNum,
      notes,
      sentiment,
      newsContext
    });

    setTradesCount('');
    setProfit('');
    setNotes('');
    setNewsContext('');
    setSentiment('neutral');
  };

  const isOverTrading = parseInt(tradesCount) > maxTradesRecommended;

  return (
    <div className="glass-panel p-6">
      <div className="flex items-center space-x-3 mb-6 border-b border-border pb-4">
        <div className="bg-primary/10 p-2 rounded-lg text-primary">
          <PlusCircle size={20} />
        </div>
        <h3 className="text-lg font-bold text-white">Nouvelle Session</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
              <Calendar size={14} /> Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-surface-light border border-border rounded-lg p-2.5 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
              <BarChart2 size={14} /> Trades
            </label>
            <input
              type="number"
              value={tradesCount}
              onChange={(e) => setTradesCount(e.target.value)}
              placeholder={`Max: ${risk.maxTrades}`}
              className={clsx(
                "w-full bg-surface-light border rounded-lg p-2.5 text-white focus:ring-2 outline-none transition-all",
                isOverTrading ? "border-loss focus:ring-loss" : "border-border focus:ring-primary"
              )}
              required
              min="1"
            />
            {isOverTrading && (
              <p className="text-loss text-xs mt-1 flex items-center font-medium">
                <AlertCircle size={12} className="mr-1" />
                Limite dépassée ({risk.maxTrades})
              </p>
            )}
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
              <DollarSign size={14} /> P&L (€)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                value={profit}
                onChange={(e) => setProfit(e.target.value)}
                placeholder="0.00"
                className="w-full bg-surface-light border border-border rounded-lg p-2.5 pl-4 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all font-mono-nums"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
              <BarChart2 size={14} /> Sentiment
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['bullish', 'neutral', 'bearish'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSentiment(s)}
                  className={clsx(
                    "p-2 rounded-lg text-xs font-bold border transition-all uppercase",
                    sentiment === s 
                      ? (s === 'bullish' ? "bg-profit/20 border-profit text-profit" : s === 'bearish' ? "bg-loss/20 border-loss text-loss" : "bg-gray-600/20 border-gray-400 text-gray-300")
                      : "bg-surface-light border-border text-gray-500 hover:border-gray-600"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
              <FileText size={14} /> News / Contexte
            </label>
            <input
              type="text"
              value={newsContext}
              onChange={(e) => setNewsContext(e.target.value)}
              placeholder="Ex: NFP, FOMC..."
              className="w-full bg-surface-light border border-border rounded-lg p-2.5 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
            />
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
              <FileText size={14} /> Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Journal de session..."
              className="w-full bg-surface-light border border-border rounded-lg p-2.5 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none min-h-[80px] text-sm"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 bg-loss/10 border border-loss/20 rounded-lg text-loss text-sm flex items-center font-medium">
            <AlertCircle size={16} className="mr-2 shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-primary hover:bg-blue-600 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 flex items-center justify-center space-x-2 active:scale-[0.98]"
        >
          <Save size={18} />
          <span>Enregistrer</span>
        </button>
      </form>
    </div>
  );
};
