import React, { useRef, useEffect } from 'react';
import { Send, Activity, Bot } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'system' | 'assistant';
  text: string;
}

interface ChatWidgetProps {
  messages: ChatMessage[];
  inputText: string;
  setInputText: (text: string) => void;
  onSend: () => void;
  loading: boolean;
  className?: string;
}

export default function ChatWidget({ messages, inputText, setInputText, onSend, loading, className = '' }: ChatWidgetProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className={`bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-sm flex flex-col ${className}`}>
      {/* Header */}
      <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
        <span className="font-mono text-[10px] font-bold text-slate-500 uppercase tracking-widest">UTE Intelligence AI Chat</span>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-[9px] font-mono text-slate-400 border border-slate-200 px-2 py-0.5 rounded bg-white">SECURE ENDPOINT</span>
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
              <span className="text-xs text-slate-500 font-mono">Vectorizing query parameters...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-slate-100">
        <div className="relative flex items-center">
          <textarea
            id="chat-writer"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste email content here, or message general talent queries..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-brand-sky focus:ring-1 focus:ring-brand-sky resize-none transition-all placeholder:text-slate-400"
            rows={2}
          />
          <button
            onClick={onSend}
            disabled={!inputText.trim() || loading}
            className="absolute right-2 p-2 bg-brand-royal text-white rounded-lg hover:bg-brand-royal/90 disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
