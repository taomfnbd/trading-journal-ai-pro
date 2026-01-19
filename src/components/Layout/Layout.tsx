import React, { type ReactNode } from 'react';
import { LayoutDashboard, History, Settings, LineChart, MessageSquare, Trash2, Database } from 'lucide-react';
import { useTradingStore } from '../../store/tradingStore';
import { clsx } from 'clsx';

interface LayoutProps {
  children: ReactNode;
  currentView: string;
  onNavigate: (view: string) => void;
}

const NavItem = ({ icon: Icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className={clsx(
      "relative flex items-center space-x-3 w-full p-3 rounded-xl transition-all duration-200 text-left group",
      active ? "bg-gradient-to-r from-blue-600/10 to-transparent text-blue-400" : "text-gray-400 hover:bg-white/5 hover:text-gray-200"
    )}
  >
    {active && (
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
    )}
    <Icon size={20} className={clsx("transition-transform group-hover:scale-110", active ? "text-blue-400" : "text-gray-500 group-hover:text-gray-300")} />
    <span className={clsx("font-medium", active ? "text-blue-100" : "")}>{label}</span>
  </button>
);

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  const { resetData, loadDemoData } = useTradingStore();

  const handleReset = () => {
    if (confirm("ATTENTION: Cela va effacer tout votre historique de trading. Êtes-vous sûr ?")) {
      resetData();
    }
  };

  const handleDemo = () => {
    if (confirm("Charger des données de démonstration ? Cela peut écraser ou s'ajouter aux données actuelles.")) {
      loadDemoData();
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-white font-sans">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-white/5 bg-[#0f111a]/80 backdrop-blur-xl p-4 fixed h-full z-50">
        <div className="mb-8 px-2 mt-4 flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-bold text-lg">T</span>
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent tracking-tight">
            TradeJournal
          </h1>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={currentView === 'dashboard'} 
            onClick={() => onNavigate('dashboard')} 
          />
          <NavItem 
            icon={History} 
            label="Historique" 
            active={currentView === 'history'} 
            onClick={() => onNavigate('history')} 
          />
          <NavItem 
            icon={LineChart} 
            label="Analyses" 
            active={currentView === 'analysis'} 
            onClick={() => onNavigate('analysis')} 
          />
          <NavItem 
            icon={MessageSquare} 
            label="Assistant IA" 
            active={currentView === 'ai'} 
            onClick={() => onNavigate('ai')} 
          />
        </nav>

        <div className="mt-auto pt-4 border-t border-white/5 space-y-2">
          <NavItem icon={Database} label="Demo Data" onClick={handleDemo} />
          <NavItem icon={Trash2} label="Reset Data" onClick={handleReset} />
          <NavItem icon={Settings} label="Paramètres" />
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 md:hidden bg-[#0f111a]/95 backdrop-blur-xl border-t border-white/5 z-50">
        <div className="flex justify-around py-2">
          {[
            { icon: LayoutDashboard, label: 'Dashboard', view: 'dashboard' },
            { icon: History, label: 'Historique', view: 'history' },
            { icon: LineChart, label: 'Analyses', view: 'analysis' },
            { icon: MessageSquare, label: 'IA', view: 'ai' },
          ].map(({ icon: Icon, label, view }) => (
            <button
              key={view}
              onClick={() => onNavigate(view)}
              className={clsx(
                "flex flex-col items-center py-2 px-4 rounded-lg transition-colors",
                currentView === view ? "text-primary" : "text-gray-500"
              )}
            >
              <Icon size={20} />
              <span className="text-[10px] mt-1">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          {children}
        </div>
        
        <footer className="mt-12 text-center text-xs text-gray-500 max-w-4xl mx-auto pb-4">
          <p>
            "Le trading Forex, CFDs et autres produits à effet de levier est hautement spéculatif 
            et comporte un risque significatif de perte. Il est possible de perdre tout votre capital. 
            Ces produits peuvent ne pas convenir à tout le monde. Ne tradez qu'avec de l'argent 
            que vous pouvez vous permettre de perdre."
          </p>
        </footer>
      </main>
    </div>
  );
};
