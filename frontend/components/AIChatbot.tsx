"use client";

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { MessageSquare, X, Send, Sparkles, User, RefreshCw } from 'lucide-react';

interface Message {
  sender: 'user' | 'assistant';
  text: string;
  isFallback?: boolean;
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState<Message[]>([
    {
      sender: 'assistant',
      text: 'مرحباً بك في مساعد لادور الذكي! 🌹 أنا هنا لمساعدتك في اختيار الساعة أو الإكسسوار المثالي أو اقتراح هدايا فاخرة لمن تحب. كيف يمكنني مساعدتك اليوم؟'
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [history, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;

    const userText = message;
    setMessage('');
    
    // Add user message to history
    const updatedHistory: Message[] = [...history, { sender: 'user', text: userText }];
    setHistory(updatedHistory);
    setIsLoading(true);

    try {
      // Map history to Gemini format, ensuring alternating roles
      let historyToSend = history
        .filter((msg, index) => !(index === 0 && msg.sender === 'assistant'))
        .slice(-10) // Increased context slightly
        .map(msg => ({
          role: msg.sender === 'user' ? 'user' : 'model' as const,
          parts: [{ text: msg.text }]
        }));

      // Gemini requires alternating user/model roles. 
      // If history ends with 'user', and we add another 'user' message, it will fail.
      // So we filter history to ensure it ends with 'model' (assistant).
      const finalHistory = [];
      let expectedRole: 'user' | 'model' = 'user';
      
      for (const msg of historyToSend) {
        if (msg.role === expectedRole) {
          finalHistory.push(msg);
          expectedRole = expectedRole === 'user' ? 'model' : 'user';
        }
      }

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userText,
          history: finalHistory
        })
      });

      if (response.ok) {
        const data = await response.json();
        setHistory(prev => [...prev, {
          sender: 'assistant',
          text: data.reply,
          isFallback: data.fallback
        }]);
      } else {
        throw new Error('Server issues');
      }
    } catch (err) {
      setHistory(prev => [...prev, {
        sender: 'assistant',
        text: 'عذراً، أواجه مشكلة في الاتصال بالخادم الآن. يرجى سؤالي مجدداً بعد ثوانٍ أو تواصل معنا عبر الواتساب مباشرة لمساعدتك الفورية.',
        isFallback: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setHistory([
      {
        sender: 'assistant',
        text: 'تمت إعادة تعيين المحادثة. كيف يمكنني مساعدتك في العثور على تشكيلتنا الفاخرة الآن؟'
      }
    ]);
  };

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-end">
      
      {/* Chat window */}
      {isOpen && (
        <div className="w-[360px] sm:w-[400px] h-[550px] rounded-3xl glassmorphism border border-secondary/20 shadow-2xl flex flex-col overflow-hidden mb-4 transform transition-all duration-300 scale-100 origin-bottom-left">
          
          {/* Header */}
          <div className="gold-gradient p-5 flex justify-between items-center text-primary">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="animate-pulse" />
              <span className="font-bold text-sm">مساعد LADOR الذكي</span>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={clearChat} 
                className="p-1 hover:bg-black/10 rounded-full transition-colors"
                title="إعادة التعيين"
              >
                <RefreshCw size={14} />
              </button>
              <button 
                onClick={() => setIsOpen(false)} 
                className="p-1 hover:bg-black/10 rounded-full transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm scrollbar-thin">
            {history.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex gap-3 max-w-[85%] ${
                  msg.sender === 'user' ? 'mr-auto flex-row-reverse' : 'ml-auto'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border text-xs shrink-0 ${
                  msg.sender === 'user' 
                    ? 'bg-secondary/10 border-secondary/30 text-secondary' 
                    : 'bg-primary/20 border-white/10 text-white'
                }`}>
                  {msg.sender === 'user' ? <User size={14} /> : 'L'}
                </div>
                
                <div className={`rounded-2xl px-4 py-3 leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-secondary text-primary font-semibold rounded-tr-none'
                    : 'bg-white/5 border border-white/5 text-white/90 rounded-tl-none'
                }`}>
                  {msg.text}
                  {msg.isFallback && (
                    <div className="mt-2 text-[10px] text-white/40 border-t border-white/5 pt-1">
                      وضع المساعدة السريعة
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 max-w-[80%] ml-auto items-center">
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-primary/20 border border-white/10 text-white text-xs">
                  L
                </div>
                <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-none px-5 py-3 flex gap-1.5 items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-white/5 bg-black/40 flex gap-2">
            <input 
              type="text" 
              placeholder="اكتب سؤالك هنا..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-full py-2.5 px-4 text-xs text-white focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/30 transition-all"
            />
            <button 
              type="submit"
              disabled={isLoading || !message.trim()}
              className="w-10 h-10 rounded-full bg-secondary text-primary flex items-center justify-center disabled:opacity-50 disabled:scale-100 hover:scale-105 transition-transform"
            >
              <Send size={14} className="rotate-180" />
            </button>
          </form>

        </div>
      )}

      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-secondary text-primary shadow-2xl flex items-center justify-center border border-secondary/50 hover:scale-110 active:scale-95 transition-all duration-300 relative group"
        aria-label="AI Assistant"
      >
        <Sparkles className="absolute w-5 h-5 animate-pulse text-primary opacity-30 group-hover:scale-125 transition-transform" />
        <MessageSquare size={22} className="relative z-10" />
      </button>

    </div>
  );
}
