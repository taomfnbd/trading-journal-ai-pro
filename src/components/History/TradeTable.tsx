import React from 'react';
import { useTradingStore } from '../../store/tradingStore';
import { formatCurrency, formatPercentage } from '../../utils/formatters';
import { Trash2, FileText, Download } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export const TradeTable: React.FC = () => {
  const { trades, deleteTrade, settings } = useTradingStore();

  const sortedTrades = [...trades].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) {
      deleteTrade(id);
    }
  };

  const handleExport = () => {
    const headers = ['Date', 'Trades', 'Profit', 'Currency', 'Sentiment', 'Contexte News', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...sortedTrades.map(t => [
        t.date,
        t.trades,
        t.profit,
        settings.currency,
        t.sentiment || '',
        `"${(t.newsContext || '').replace(/"/g, '""')}"`,
        `"${(t.notes || '').replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `trading_journal_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  if (trades.length === 0) {
    return (
      <div className="glass-panel p-8 text-center text-gray-500">
        <FileText size={48} className="mx-auto mb-4 opacity-50" />
        <p>Aucun historique de trade.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel overflow-hidden">
      <div className="p-6 border-b border-white/5 flex justify-between items-center">
        <h3 className="text-xl font-bold">Historique Récent</h3>
        <button 
          onClick={handleExport}
          className="flex items-center space-x-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
        >
          <Download size={16} />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-surface-light/50 text-gray-400 text-sm uppercase">
            <tr>
              <th className="p-4 font-medium">Date</th>
              <th className="p-4 font-medium text-center">Trades</th>
              <th className="p-4 font-medium text-right">P&L</th>
              <th className="p-4 font-medium">Notes</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sortedTrades.map((trade) => (
              <tr key={trade.id} className="hover:bg-white/5 transition-colors">
                <td className="p-4 font-medium">
                  {format(parseISO(trade.date), 'dd MMM yyyy')}
                </td>
                <td className="p-4 text-center text-gray-300">
                  {trade.trades}
                </td>
                <td className="p-4 text-right font-bold">
                  <span className={trade.profit >= 0 ? "text-profit" : "text-loss"}>
                    {formatCurrency(trade.profit, settings.currency)}
                  </span>
                </td>
                <td className="p-4 text-gray-400 max-w-xs truncate">
                  {trade.notes || '-'}
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleDelete(trade.id)}
                    className="p-2 text-gray-500 hover:text-red-400 transition-colors rounded-full hover:bg-white/5"
                    title="Supprimer"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
