'use client';

import { useState, useCallback } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface UseAIReturn {
  messages: Message[];
  loading: boolean;
  error: string | null;
  sendMessage: (text: string) => Promise<void>;
  clearHistory: () => void;
}

const INITIAL_MESSAGE: Message = {
  role: 'assistant',
  content: 'Welcome to LADOR. I am your personal luxury shopping butler. How may I assist you today?',
};

export function useAI(): UseAIReturn {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    setError(null);

    // Build Gemini-compatible history (exclude initial greeting)
    const historyToSend = messages.slice(1).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user' as const,
      parts: [{ text: m.content }],
    }));

    // Ensure roles alternate
    const finalHistory = [];
    let expectedRole: 'user' | 'model' = 'user';
    for (const msg of historyToSend) {
      if (msg.role === expectedRole) {
        finalHistory.push(msg);
        expectedRole = expectedRole === 'user' ? 'model' : 'user';
      }
    }

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: finalHistory }),
      });

      const data = await res.json();

      if (data.status === 'success') {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        throw new Error(data.message || 'Unknown error');
      }
    } catch (err: any) {
      setError('Experiencing a momentary delay. Please try again.');
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'I apologize — I am having a brief interruption. Please try again in a moment.' },
      ]);
    } finally {
      setLoading(false);
    }
  }, [messages, loading]);

  const clearHistory = useCallback(() => {
    setMessages([INITIAL_MESSAGE]);
    setError(null);
  }, []);

  return { messages, loading, error, sendMessage, clearHistory };
}
