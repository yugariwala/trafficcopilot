'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Message { id: string; sender: 'ai' | 'officer'; text: string; }

const INITIAL_MESSAGES: Message[] = [
  { id: '1', sender: 'ai', text: 'Monitoring SG Highway incident. Ask me anything about situation, clearance, or safety.' },
  { id: '2', sender: 'officer', text: 'Is it safe to open the southbound lane?' },
  { id: '3', sender: 'ai', text: 'Not yet. Debris spans both lanes near Sarkhej junction. Recommend keeping southbound closed 20–25 more minutes.' },
];

const CHIPS = [
  'Is lane 2 safe to open?',
  'How long until clearance?',
  'Should I call more units?'
];

export function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    
    const newOfficerMsg: Message = { id: Date.now().toString(), sender: 'officer', text };
    setMessages(prev => [...prev, newOfficerMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          feature: "ai_chat", 
          messages: [...messages, newOfficerMsg].map(m => ({
            role: m.sender === 'ai' ? 'assistant' : 'user',
            content: m.text
          }))
        })
      });
      const data = await res.json();
      setIsTyping(false);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: 'ai', text: data.reply }]);
    } catch (e) {
      setIsTyping(false);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: 'ai', text: "I'm having trouble connecting right now. Please try again." }]);
    }
  };

  return (
    <>
      {/* Toggle Button — fixed bottom-right, over the map (left of sidebar) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-[320px] z-[9999] w-14 h-14 rounded-full text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-lg"
        style={{ background: '#8b5cf6', boxShadow: '0 4px 20px rgba(139,92,246,0.5)' }}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
        {!isOpen && <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />}
      </button>

      {/* Chat Panel — fixed, opens upward from the button, over the map */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed z-[9998] flex flex-col overflow-hidden rounded-2xl"
            style={{
              bottom: '5.5rem',
              right: '320px',
              width: '340px',
              height: '460px',
              background: 'rgba(255,255,255,0.92)',
              backdropFilter: 'blur(24px)',
              border: '1px solid rgba(255,255,255,0.7)',
              boxShadow: '0 12px 48px rgba(0,0,0,0.18)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-gray-100 shrink-0 bg-white/60">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-[#8b5cf6] flex items-center justify-center shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] font-semibold text-[#1a1f36]">AI Co-Pilot</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00c97d] animate-pulse" />
                  </div>
                  <span className="text-[10px] text-[#00c97d] font-semibold">Live Analysis</span>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-[#8892b0]" />
              </button>
            </div>

            {/* Messages — scrollable */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar">
              {messages.map(msg => (
                <div key={msg.id} className={cn('flex', msg.sender === 'ai' ? 'justify-start' : 'justify-end')}>
                  <div className={cn(
                    'max-w-[85%] p-2.5 text-[11px] leading-relaxed shadow-sm',
                    msg.sender === 'ai'
                      ? 'bg-white border border-gray-100 text-[#1a1f36] rounded-2xl rounded-tl-sm'
                      : 'bg-[#1a6bff] text-white rounded-2xl rounded-tr-sm'
                  )}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-tl-sm flex gap-1 items-center">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Chips */}
            <div className="px-3 py-2 flex flex-wrap gap-1.5 border-t border-gray-100 shrink-0">
              {CHIPS.map((chip, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(chip)}
                  className="text-[9px] font-bold text-[#1a6bff] border border-[#1a6bff]/20 bg-white/80 px-2.5 py-1.5 rounded-full hover:bg-[#1a6bff] hover:text-white transition-all"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-100 shrink-0 bg-white/40">
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend(input)}
                  placeholder="Ask your AI Co-Pilot..."
                  className="w-full h-9 pl-3 pr-10 bg-white border border-gray-100 rounded-xl text-[12px] outline-none focus:ring-2 focus:ring-blue-100 text-[#1a1f36] placeholder:text-[#8892b0]"
                />
                <button
                  onClick={() => handleSend(input)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#1a6bff] rounded-lg flex items-center justify-center hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <Send className="w-3 h-3 text-white" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
