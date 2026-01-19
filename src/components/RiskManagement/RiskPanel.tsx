import React from 'react';
import { useTradingStore } from '../../store/tradingStore';
import { calculateRisk, getTierColor } from '../../utils/riskManagement';
import { Shield, AlertTriangle, Target, Briefcase } from 'lucide-react';
import { clsx } from 'clsx';

export const RiskPanel: React.FC = () => {
  const { settings, getBalance } = useTradingStore();
  const balance = getBalance();
  const risk = calculateRisk(balance);
  
  const getTierStyle = (tier: string) => {
    switch(tier) {
      case 'small': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'medium': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'large': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="glass-panel p-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
      
      <div className="flex justify-between items-start mb-8 relative z-10">
        <div className="flex items-center space-x-4">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-600/5 border border-blue-500/10 text-blue-400 shadow-lg shadow-blue-500/10">
            <Shield size={28} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Risk Management</h3>
            <p className="text-sm text-gray-400 mt-1">Recommandations basées sur {balance} {settings.currency}</p>
          </div>
        </div>
        <div className={clsx("px-4 py-1.5 rounded-full text-xs font-bold border uppercase tracking-wider shadow-sm", getTierStyle(risk.tier))}>
          {risk.tier} Tier
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
        {/* Lot Size Card */}
        <div className="glass-card p-5 bg-surface-light/50 bg-gradient-to-br from-white/5 to-transparent">
          <div className="flex items-center space-x-3 mb-3 text-gray-400">
            <Briefcase size={18} />
            <span className="text-sm font-medium uppercase tracking-wide">Taille de Lot Totale</span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-4xl font-bold text-white tracking-tight">{risk.totalLot}</span>
            <span className="text-sm text-gray-500">lots</span>
          </div>
          <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center">
             <span className="text-sm text-gray-400">Max Trades / Jour</span>
             <span className="text-lg font-bold text-amber-400">{risk.maxTrades}</span>
          </div>
        </div>

        {/* TP Split Card */}
        <div className="glass-card p-5 bg-surface-light/50 bg-gradient-to-br from-white/5 to-transparent flex flex-col justify-center">
          <div className="flex items-center space-x-3 mb-4 text-gray-400">
            <Target size={18} />
            <span className="text-sm font-medium uppercase tracking-wide">Répartition TP</span>
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">TP1 (Sécurisation)</span>
                <span className="text-emerald-400 font-bold">{risk.tp1}</span>
              </div>
              <div className="h-1.5 w-full bg-surface-light rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '40%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">TP2 (Croissance)</span>
                <span className="text-emerald-400 font-bold">{risk.tp2}</span>
              </div>
              <div className="h-1.5 w-full bg-surface-light rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500/70 rounded-full" style={{ width: '30%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">TP3 (Runner)</span>
                <span className="text-emerald-400 font-bold">{risk.tp3}</span>
              </div>
              <div className="h-1.5 w-full bg-surface-light rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500/40 rounded-full" style={{ width: '30%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/10 flex items-start space-x-4">
        <div className="p-2 bg-amber-500/20 rounded-lg text-amber-500 mt-1">
          <AlertTriangle size={18} />
        </div>
        <div className="text-sm">
          <p className="font-bold text-amber-400 mb-1 text-base">Stratégie Pip Locking</p>
          <div className="text-gray-300 space-y-1">
            <p>• <span className="text-white font-medium">TP1 atteint :</span> Déplacer SL au Break-Even immédiatement.</p>
            <p>• <span className="text-white font-medium">TP2 atteint :</span> Laisser courir le reste (TP3 est protégé).</p>
            {risk.note && <p className="text-blue-300 italic mt-2 text-xs">{risk.note}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
