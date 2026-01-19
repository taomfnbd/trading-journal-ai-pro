import React, { useState } from 'react';
import { Layout } from './components/Layout/Layout';
import { StatsCards } from './components/Dashboard/StatsCards';
import { EquityChart } from './components/Dashboard/EquityChart';
import { RiskPanel } from './components/RiskManagement/RiskPanel';
import { EntryForm } from './components/TradeEntry/EntryForm';
import { TradeTable } from './components/History/TradeTable';
import { ChatInterface } from './components/AIAssistant/ChatInterface';
import { AIInsights } from './components/Dashboard/AIInsights';
import { LiveInsights } from './components/Dashboard/LiveInsights';
import { PnLCalendar } from './components/Dashboard/PnLCalendar';
import { WeeklyAIStats } from './components/Dashboard/WeeklyAIStats';
import { Construction } from 'lucide-react';
import { useTradingStore } from './store/tradingStore';
import { useEffect } from 'react';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const { trades, loadDemoData } = useTradingStore();

  useEffect(() => {
    // Auto-load demo data if empty for instant "Wow" effect
    if (trades.length === 0) {
      loadDemoData();
    }
  }, [trades.length, loadDemoData]);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <>
            <section>
              <StatsCards />
            </section>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <EquityChart />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <PnLCalendar />
                  <WeeklyAIStats />
                </div>
                <div className="block lg:hidden">
                  <TradeTable />
                </div>
              </div>
              <div className="space-y-8">
                <AIInsights />
                <LiveInsights />
                <RiskPanel />
                <EntryForm />
              </div>
            </div>
            {/* Historique résumé en bas sur desktop */}
            <div className="hidden lg:block pt-8">
               <h3 className="text-xl font-bold mb-4">Derniers Trades</h3>
               <TradeTable />
            </div>
          </>
        );
      case 'history':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Historique Complet</h2>
            <TradeTable />
          </div>
        );
      case 'analysis':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Analyses Détaillées</h2>
            <EquityChart />
            <div className="glass-panel p-12 flex flex-col items-center justify-center text-gray-500">
              <Construction size={48} className="mb-4 opacity-50" />
              <p>Plus d'outils d'analyse (Winrate par jour, Drawdown max, etc.) bientôt disponibles.</p>
            </div>
          </div>
        );
      case 'ai':
        return (
          <div className="h-[calc(100vh-140px)]">
             <ChatInterface />
          </div>
        );
      default:
        return <div>Vue non trouvée</div>;
    }
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      <div key={currentView} className="animate-fade-in">
        {renderView()}
      </div>
    </Layout>
  );
}

export default App;
