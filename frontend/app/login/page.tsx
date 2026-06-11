'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, CheckCircle, ArrowRight, ChevronLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/store/useToast';

type Mode = 'login' | 'signup' | 'forgot';

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState('ar');
  const router = useRouter();
  const { addToast } = useToast();

  useEffect(() => {
    setLang(localStorage.getItem('lador_lang') || 'ar');
    // If already logged in, redirect
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) router.replace('/');
    });
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;

        // Fetch user profile to check role
        const { data: profile } = await supabase
          .from('profiles')
          .select('role, full_name')
          .eq('id', data.user.id)
          .single();

        const name = profile?.full_name || data.user.email?.split('@')[0] || 'بك';
        addToast(lang === 'ar' ? `أهلاً وسهلاً ${name}! 🌹` : `Welcome back, ${name}!`);

        if (profile?.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/profile');
        }

      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        if (data.user) {
          // Create profile
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email: email,
            full_name: fullName,
            role: 'customer',
          });

          addToast(lang === 'ar' ? `مرحباً ${fullName}! تم إنشاء حسابك بنجاح 🎉` : `Welcome ${fullName}! Account created.`);
          router.push('/profile');
        }

      } else if (mode === 'forgot') {
        // Send notification to admin instead of email reset
        const { error } = await supabase.from('notifications').insert({
          type: 'forgot_password',
          message: `العميل ${email} نسي كلمة السر. يرجى التواصل معه وحل المشكلة.`,
          metadata: { email },
          is_read: false,
        });
        if (error) throw error;
        addToast(lang === 'ar' ? 'تم إرسال طلبك لمدير النظام. سيتم التواصل معك قريباً.' : 'Request sent to admin.', 'info');
        setMode('login');
      }
    } catch (err: any) {
      addToast(lang === 'ar' ? `خطأ: ${err.message}` : `Error: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const titles: Record<Mode, string> = {
    login: lang === 'ar' ? 'تسجيل الدخول' : 'Sign In',
    signup: lang === 'ar' ? 'إنشاء حساب' : 'Create Account',
    forgot: lang === 'ar' ? 'نسيت كلمة السر؟' : 'Forgot Password?',
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Ambient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,_rgba(212,175,55,0.05)_0%,_transparent_65%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,_rgba(18,66,40,0.07)_0%,_transparent_65%)]" />

      {/* Back to Home */}
      <Link href="/" className="absolute top-6 right-6 flex items-center gap-2 text-white/40 hover:text-secondary transition-colors text-sm group">
        <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        {lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Circular Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative w-20 h-20 rounded-full border-2 border-secondary/40 overflow-hidden shadow-[0_0_50px_rgba(212,175,55,0.3)] mb-5">
            <Image src="/logo.png" alt="LADOR" fill className="object-cover rounded-full" />
          </div>
          <p className="text-xs text-secondary/70 tracking-[0.4em] uppercase font-black">LADOR Luxury</p>
        </div>

        {/* Card */}
        <div className="bg-white/[0.03] border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-sm shadow-2xl">
          <h1 className="text-3xl font-black text-center mb-2">{titles[mode]}</h1>
          <p className="text-white/40 text-sm text-center mb-8">
            {mode === 'login' && (lang === 'ar' ? 'ادخل بياناتك للوصول لحسابك' : 'Enter your details to access your account')}
            {mode === 'signup' && (lang === 'ar' ? 'أنشئ حسابك وانضم لعالم لادور' : 'Create your account and join Lador')}
            {mode === 'forgot' && (lang === 'ar' ? 'سنرسل طلبك لمدير النظام ليساعدك' : 'We\'ll notify the admin to help you')}
          </p>

          <form onSubmit={handleAuth} className="flex flex-col gap-4">
            {mode === 'signup' && (
              <div className="relative">
                <User size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pr-11 pl-4 text-sm text-white focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/20 transition-all"
                />
              </div>
            )}

            <div className="relative">
              <Mail size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="email"
                placeholder={lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pr-11 pl-4 text-sm text-white focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/20 transition-all"
              />
            </div>

            {mode !== 'forgot' && (
              <div className="relative">
                <Lock size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder={lang === 'ar' ? 'كلمة المرور' : 'Password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pr-11 pl-10 text-sm text-white focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            )}

            {mode === 'login' && (
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-xs text-white/30 hover:text-secondary transition-colors text-right"
              >
                {lang === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
              </button>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full bg-secondary text-black font-black py-4 rounded-2xl text-sm uppercase tracking-widest hover:bg-amber-400 hover:scale-[1.02] transition-all duration-300 disabled:opacity-60 disabled:scale-100 flex items-center justify-center gap-3 shadow-[0_8px_30px_rgba(212,175,55,0.25)]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : (
                <>
                  {titles[mode]}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Mode switcher */}
          <div className="mt-6 text-center text-sm text-white/40">
            {mode === 'login' ? (
              <>
                {lang === 'ar' ? 'ليس لديك حساب؟' : "Don't have an account?"}
                {' '}
                <button onClick={() => setMode('signup')} className="text-secondary font-bold hover:underline">
                  {lang === 'ar' ? 'سجل الآن' : 'Sign up'}
                </button>
              </>
            ) : (
              <button onClick={() => setMode('login')} className="text-secondary font-bold hover:underline">
                {lang === 'ar' ? 'العودة لتسجيل الدخول' : 'Back to login'}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
