'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Bot } from 'lucide-react';
import { useAI } from '@/hooks/useAI';
import Link from 'next/link';

const QUICK_ACTIONS = ["Find a Gift 🎁", "Men's Collection", "Women's Accessories"];

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const { messages, loading, sendMessage, clearHistory } = useAI();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input);
    setInput('');
  };

  const handleQuick = (action: string) => {
    sendMessage(action);
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end gap-3">
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="w-[380px] h-[580px] bg-[#0a0a0a]/90 backdrop-blur-3xl border border-white/10 rounded-[36px] shadow-[0_30px_80px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-secondary/10 border border-secondary/20 flex items-center justify-center text-secondary">
                  <Bot size={20} />
                </div>
                <div>
                  <p className="text-white text-xs font-black uppercase tracking-[0.2em]">LADOR Butler</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] text-white/30 uppercase tracking-widest">Online · AI Powered</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={clearHistory} className="text-white/20 hover:text-white/60 transition-colors text-[10px] uppercase tracking-widest font-bold">Clear</button>
                <button onClick={() => setIsOpen(false)} className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-white/30 hover:text-white transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-secondary text-black font-semibold rounded-3xl rounded-br-md'
                      : 'bg-white/5 border border-white/8 text-white/90 rounded-3xl rounded-bl-md'
                  }`}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/8 px-4 py-3 rounded-3xl rounded-bl-md flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="px-5 py-2 flex gap-2 overflow-x-auto flex-shrink-0 scrollbar-hide">
              {QUICK_ACTIONS.map((a) => (
                <button
                  key={a}
                  onClick={() => handleQuick(a)}
                  disabled={loading}
                  className="whitespace-nowrap text-[10px] uppercase tracking-widest font-bold px-3 py-2 rounded-full border border-white/10 text-white/40 hover:text-white hover:border-secondary/40 transition-all disabled:opacity-30"
                >
                  {a}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 pt-2 flex-shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder="Ask your butler…"
                  disabled={loading}
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-secondary/50 transition-all disabled:opacity-50"
                />
                <button
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center text-black hover:bg-amber-400 transition-all disabled:opacity-40 flex-shrink-0"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen(v => !v)}
        className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-secondary via-amber-400 to-yellow-300 text-black flex items-center justify-center shadow-[0_0_40px_rgba(212,175,55,0.5)] border-2 border-white/10"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X size={26} />
            </motion.span>
          ) : (
            <motion.span key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <Sparkles size={26} />
            </motion.span>
          )}
        </AnimatePresence>
        {/* Notification dot */}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-black animate-pulse" />
        )}
      </motion.button>
    </div>
  );
}
