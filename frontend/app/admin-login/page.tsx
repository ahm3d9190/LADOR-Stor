'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminLoginPage() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const redirect     = searchParams.get('redirect') || '/admin';

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res  = await fetch(`/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (data.status === 'success' && data.user?.role === 'admin') {
        const token = data.session.access_token;
        // Store token in a cookie so middleware can read it
        document.cookie = `lador_admin_token=${token}; path=/; max-age=${60 * 60 * 24}; SameSite=Lax`;
        // Also store in localStorage for API calls
        localStorage.setItem('lador_token', token);
        router.push(redirect);
      } else if (data.status === 'success' && data.user?.role !== 'admin') {
        setError('Access denied. Admin privileges required.');
      } else {
        setError(data.message || 'Invalid credentials.');
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(212,175,55,0.06)_0%,_transparent_70%)]" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-px bg-gradient-to-r from-transparent via-secondary/40 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo & Title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[20px] bg-secondary/10 border border-secondary/20 text-secondary mb-6 shadow-[0_0_40px_rgba(212,175,55,0.15)]">
            <Lock size={28} />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">Admin Access</h1>
          <p className="text-white/30 text-sm">LADOR Mission Control · Restricted</p>
        </div>

        {/* Card */}
        <div className="bg-white/[0.03] border border-white/8 rounded-[32px] p-8 backdrop-blur-xl shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2 block">
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="admin@lador.store"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white placeholder:text-white/20 focus:outline-none focus:border-secondary/60 transition-all text-sm"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2 block">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 pr-14 text-white placeholder:text-white/20 focus:outline-none focus:border-secondary/60 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex items-center gap-3 text-red-400 bg-red-500/10 border border-red-500/20 rounded-2xl px-4 py-3 text-sm"
              >
                <AlertCircle size={16} className="flex-shrink-0" />
                {error}
              </motion.div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-secondary text-black font-black uppercase tracking-widest py-4 rounded-2xl hover:bg-amber-400 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-[0_8px_32px_rgba(212,175,55,0.2)]"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> Verifying…</>
              ) : (
                'Enter Dashboard'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-white/15 text-[10px] uppercase tracking-widest mt-6">
          LADOR Luxury Store · Admin Portal · Restricted Access
        </p>
      </motion.div>
    </div>
  );
}
