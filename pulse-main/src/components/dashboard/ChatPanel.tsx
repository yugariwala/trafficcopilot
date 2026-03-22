'use client';

import { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { GlassCard } from '@/components/shared/GlassCard';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function ChatPanel() {
  const { state, sendChatMessage } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.chatMessages]);

  useEffect(() => {
    const lastMsg = state.chatMessages[state.chatMessages.length - 1];
    if (lastMsg?.role === 'user') {
      setIsTyping(true);
      const timer = setTimeout(() => setIsTyping(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [state.chatMessages]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendChatMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <GlassCard className="flex flex-col h-[220px]" animate={true} delay={0.2}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/30">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-ai-purple to-primary rounded-lg flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold text-foreground">AI Assistant</span>
        </div>
        <span className="text-[10px] text-gray-400 font-medium">Gemini-Powered</span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-2 space-y-2.5">
        <AnimatePresence>
          {state.chatMessages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'ai' && (
                <div className="w-6 h-6 bg-ai-purple/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5 text-ai-purple" />
                </div>
              )}
              <div className={`
                max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed
                ${msg.role === 'user' 
                  ? 'bg-primary text-white rounded-br-md' 
                  : 'bg-white/60 text-foreground rounded-bl-md border border-white/40'
                }
              `}>
                {msg.content}
                <div className={`text-[9px] mt-1 ${msg.role === 'user' ? 'text-white/60' : 'text-gray-400'}`}>
                  {msg.timestamp}
                </div>
              </div>
              {msg.role === 'user' && (
                <div className="w-6 h-6 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5 text-primary" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2 items-center"
          >
            <div className="w-6 h-6 bg-ai-purple/10 rounded-lg flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 text-ai-purple" />
            </div>
            <div className="bg-white/60 px-3 py-2 rounded-xl border border-white/40 flex gap-1">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full typing-dot"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full typing-dot"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full typing-dot"></span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="px-3 py-2 border-t border-white/30">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI about traffic situation..."
            className="flex-1 bg-white/50 border border-white/50 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all placeholder:text-gray-400"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="w-8 h-8 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-primary/20 
              hover:shadow-lg hover:shadow-primary/30 active:scale-95 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </GlassCard>
  );
}
