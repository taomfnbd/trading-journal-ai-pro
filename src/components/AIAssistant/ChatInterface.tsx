import React, { useState, useRef, useEffect } from 'react';
import { useAI } from '../../hooks/useAI';
import { Send, Bot, User, Key, Loader, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

export const ChatInterface: React.FC = () => {
  const { messages, sendMessage, isLoading, error, hasKey, setApiKey } = useAI();
  const [input, setInput] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput('');
  };

  const handleQuickAction = (action: string) => {
    if (isLoading) return;
    sendMessage(action);
  };

  const saveKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKeyInput.trim()) {
      setApiKey(apiKeyInput.trim());
    }
  };

  if (!hasKey) {
    return (
      <div className="glass-panel p-8 text-center h-[500px] flex flex-col items-center justify-center">
        <Bot size={48} className="text-ai mb-4" />
        <h3 className="text-xl font-bold mb-2">Assistant Trading IA</h3>
        <p className="text-gray-400 mb-6 max-w-md">
          Pour utiliser l'assistant Claude, vous devez configurer votre clé API Anthropic. 
          La clé est stockée uniquement dans votre navigateur.
        </p>
        <form onSubmit={saveKey} className="w-full max-w-sm flex space-x-2">
          <div className="relative flex-1">
            <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="sk-ant-..."
              className="w-full bg-surface-light/50 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white focus:ring-2 focus:ring-ai outline-none"
              required
            />
          </div>
          <button 
            type="submit"
            className="bg-ai hover:bg-purple-400 text-background font-bold px-4 py-2 rounded-lg transition-colors"
          >
            Sauvegarder
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="glass-panel flex flex-col h-[600px]">
      <div className="p-4 border-b border-white/5 flex justify-between items-center bg-surface-light/30">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full bg-ai/10 flex items-center justify-center border border-ai/20">
            <Bot className="text-ai" size={18} />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Trading Assistant</h3>
            <p className="text-xs text-ai font-medium flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-ai mr-1.5 animate-pulse"></span>
              GPT-5.2 (Alpha Preview)
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-10">
            <Sparkles className="mx-auto mb-2 opacity-50" size={32} />
            <p>Posez-moi une question sur votre trading ou utilisez les actions rapides.</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={clsx("flex space-x-3", msg.role === 'user' ? "justify-end" : "justify-start")}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-ai/20 flex items-center justify-center shrink-0">
                <Bot size={16} className="text-ai" />
              </div>
            )}
            <div className={clsx(
              "p-3 rounded-lg max-w-[80%] whitespace-pre-wrap text-sm",
              msg.role === 'user' 
                ? "bg-blue-600 text-white rounded-tr-none" 
                : "bg-surface-light/80 text-gray-200 rounded-tl-none border border-white/5"
            )}>
              {msg.content}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center shrink-0">
                <User size={16} className="text-blue-400" />
              </div>
            )}
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start space-x-3">
             <div className="w-8 h-8 rounded-full bg-ai/20 flex items-center justify-center shrink-0">
                <Bot size={16} className="text-ai" />
              </div>
              <div className="bg-surface-light/80 p-3 rounded-lg rounded-tl-none border border-white/5 flex items-center">
                <Loader size={16} className="animate-spin text-ai mr-2" />
                <span className="text-gray-400 text-sm">Analyse en cours...</span>
              </div>
          </div>
        )}
        
        {error && (
           <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-white/5 bg-surface-light/30">
        <div className="flex space-x-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
          <button 
            onClick={() => handleQuickAction("📊 Analyse ma performance globale et donne moi 3 points à améliorer.")}
            className="whitespace-nowrap px-3 py-1.5 bg-surface border border-white/10 rounded-full text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
          >
            📊 Analyse Performance
          </button>
          <button 
            onClick={() => handleQuickAction("⚠️ Vérifie si je respecte bien mon risk management.")}
            className="whitespace-nowrap px-3 py-1.5 bg-surface border border-white/10 rounded-full text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
          >
            ⚠️ Check Risk
          </button>
          <button 
            onClick={() => handleQuickAction("💡 Donne-moi un conseil psychologique pour trader aujourd'hui.")}
            className="whitespace-nowrap px-3 py-1.5 bg-surface border border-white/10 rounded-full text-xs text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
          >
            💡 Conseil Psycho
          </button>
        </div>

        <form onSubmit={handleSend} className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Posez une question à votre coach..."
            className="flex-1 bg-surface-light/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-ai outline-none"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            disabled={isLoading || !input.trim()}
            className="bg-ai hover:bg-purple-400 disabled:opacity-50 disabled:cursor-not-allowed text-background font-bold p-2 rounded-lg transition-colors"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};
