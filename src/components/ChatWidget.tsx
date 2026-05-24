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
    <div className={`bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-sm flex flex-col ${className}`}>
      {/* Header */}
      <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
          <span className="font-mono text-[10px] font-bold text-slate-500 uppercase tracking-widest">UTE Intelligence AI Chat</span>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[9px] font-mono text-slate-400 border border-slate-200 px-2 py-0.5 rounded bg-white">SECURE ENDPOINT</span>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center bg-slate-200/60 p-1 rounded-lg w-fit">
          <button 
            onClick={() => setMode('analyse')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${mode === 'analyse' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Activity className="w-3.5 h-3.5" /> Analyse
          </button>
          <button 
            onClick={() => setMode('chat')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${mode === 'chat' ? 'bg-white text-brand-royal shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Bot className="w-3.5 h-3.5" /> Chat
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[400px]">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            {msg.role !== 'user' && (
               <span className="text-[9px] font-mono font-bold text-slate-400 mb-1 ml-1">
                 {msg.role === 'system' ? 'SYSTEM' : 'UTE Intelligence Bot'}
               </span>
            )}
            <div className={`
              max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap
              ${msg.role === 'user' 
                ? 'bg-brand-royal text-white rounded-br-none' 
                : msg.role === 'system'
                  ? 'bg-amber-50 text-amber-800 border border-amber-100 rounded-bl-none text-xs font-mono'
                  : 'bg-slate-50 text-slate-700 border border-slate-100 rounded-bl-none leading-relaxed'}
            `}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex flex-col items-start">
            <span className="text-[9px] font-mono font-bold text-slate-400 mb-1 ml-1">UTE Intelligence Bot</span>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-royal animate-spin" />
              <span className="text-xs text-slate-500 font-mono">
                {mode === 'analyse' ? 'Vectorizing and parsing requirements...' : 'Processing query...'}
              </span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-slate-100">
        <div className="relative flex items-end gap-2">
          <button
            onClick={onOpenAttachment}
            className="p-3 mb-1 text-slate-400 hover:text-brand-royal hover:bg-blue-50 rounded-lg transition-colors shrink-0"
            title="Attach Abstract or Email"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <div className="relative flex-1">
            <textarea
              id="chat-writer"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={mode === 'analyse' ? "Paste requirements or attach a document to extract specs..." : "Ask a general question..."}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky resize-none transition-all placeholder:text-slate-400"
              rows={2}
            />
            <button
              onClick={mode === 'analyse' ? onAnalyze : onSend}
              disabled={!inputText.trim() || loading}
              className={`absolute right-2 bottom-3 p-2 text-white rounded-lg disabled:opacity-50 transition-colors
                ${mode === 'analyse' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-brand-royal hover:bg-brand-royal/90'}`}
              title={mode === 'analyse' ? "Run Analysis" : "Send Chat"}
            >
              {mode === 'analyse' ? <Activity className="w-4 h-4" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
