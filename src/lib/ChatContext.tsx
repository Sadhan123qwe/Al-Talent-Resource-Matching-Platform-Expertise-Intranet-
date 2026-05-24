import React, { createContext, useContext, useState } from 'react';

export interface ChatMessage {
  role: 'user' | 'system' | 'assistant';
  text: string;
}

interface ChatContextType {
  chatMessages: ChatMessage[];
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  chatLoading: boolean;
  setChatLoading: (b: boolean) => void;
  chatInputText: string;
  setChatInputText: (t: string) => void;
  analyzing: boolean;
  setAnalyzing: (b: boolean) => void;
  addChatMessage: (role: 'user' | 'system' | 'assistant', text: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: 'system',
      text: 'Welcome to UTE Intelligence! Drag/upload a project spec document or paste your corporate recruitment email to trigger active vector analysis.'
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatInputText, setChatInputText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const addChatMessage = (role: 'user' | 'system' | 'assistant', text: string) => {
    setChatMessages(prev => [...prev, { role, text }]);
  };

  return (
    <ChatContext.Provider value={{
      chatMessages,
      setChatMessages,
      chatLoading,
      setChatLoading,
      chatInputText,
      setChatInputText,
      analyzing,
      setAnalyzing,
      addChatMessage
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
