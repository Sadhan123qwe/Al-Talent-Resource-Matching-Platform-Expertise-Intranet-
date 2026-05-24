import React, { useRef, useEffect, useState } from 'react';
import { Send, Activity, Bot, Paperclip } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'system' | 'assistant';
  text: string;
}

interface ChatWidgetProps {
  messages: ChatMessage[];
  inputText: string;
  setInputText: (text: string) => void;
  onSend: () => void;
  onAnalyze: () => void;
  onOpenAttachment: () => void;
  loading: boolean;
  className?: string;
}

export default function ChatWidget({ 
  messages, 
  inputText, 
  setInputText, 
  onSend, 
  onAnalyze,
  onOpenAttachment,
  loading, 
  className = '' 
}: ChatWidgetProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'analyse' | 'chat'>('analyse');

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!inputText.trim() || loading) return;
      mode === 'analyse' ? onAnalyze() : onSend();
    }
  };

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.6)] flex flex-col ${className}`}>
      {/* Header */}
      <div className="bg-slate-950/80 border-b border-slate-800 px-4 py-2.5 flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
          <span className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-widest">UTE Intelligence AI Chat</span>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[8px] font-mono text-slate-400 border border-slate-800 px-2 py-0.5 rounded bg-slate-900">SECURE ENDPOINT</span>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center bg-slate-800 p-0.5 rounded-lg w-fit">
          <button 
            onClick={() => setMode('analyse')}
            className={`flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-md transition-all ${mode === 'analyse' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Activity className="w-3 h-3" /> Analyse
          </button>
          <button 
            onClick={() => setMode('chat')}
            className={`flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-md transition-all ${mode === 'chat' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Bot className="w-3 h-3" /> Chat
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 max-h-[300px]">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            {msg.role !== 'user' && (
               <span className="text-[8px] font-mono font-bold text-slate-500 mb-0.5 ml-1">
                 {msg.role === 'system' ? 'SYSTEM' : 'UTE Intelligence Bot'}
               </span>
            )}
            <div className={`
              max-w-[85%] rounded-xl px-3 py-2 text-xs whitespace-pre-wrap
              ${msg.role === 'user' 
                ? 'bg-brand-royal text-white rounded-br-none' 
                : msg.role === 'system'
                  ? 'bg-amber-950/30 text-amber-300 border border-amber-900/40 rounded-bl-none font-mono'
                  : 'bg-slate-800 text-slate-100 border border-slate-700/60 rounded-bl-none leading-relaxed'}
            `}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex flex-col items-start">
            <span className="text-[8px] font-mono font-bold text-slate-500 mb-0.5 ml-1">UTE Intelligence Bot</span>
            <div className="bg-slate-800 border border-slate-700/60 rounded-xl rounded-bl-none px-3 py-2 flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-brand-royal animate-spin" />
              <span className="text-xs text-slate-400 font-mono">
                {mode === 'analyse' ? 'Vectorizing and parsing requirements...' : 'Processing query...'}
              </span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="p-2 bg-slate-950 border-t border-slate-800">
        <div className="relative flex items-end gap-1.5">
          <button
            onClick={onOpenAttachment}
            className="p-2 mb-0.5 text-slate-400 hover:text-brand-royal hover:bg-slate-800 rounded-lg transition-colors shrink-0"
            title="Attach Abstract or Email"
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <div className="relative flex-1">
            <textarea
              id="chat-writer"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={mode === 'analyse' ? "Paste specs or email..." : "Ask a question..."}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-3 pr-10 text-xs text-white focus:outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky resize-none transition-all placeholder:text-slate-500"
              rows={2}
            />
            <button
              onClick={mode === 'analyse' ? onAnalyze : onSend}
              disabled={!inputText.trim() || loading}
              className={`absolute right-1.5 bottom-2 p-1.5 text-white rounded-lg disabled:opacity-50 transition-colors
                ${mode === 'analyse' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-brand-royal hover:bg-brand-royal/90'}`}
              title={mode === 'analyse' ? "Run Analysis" : "Send Chat"}
            >
              {mode === 'analyse' ? <Activity className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
