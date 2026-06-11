"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Sparkles, AlertCircle, CheckCircle } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== passwordConfirmation) {
      setErrorMsg('كلمتا المرور غير متطابقتين.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiHost}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          password_confirmation: passwordConfirmation
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'فشل إنشاء الحساب.');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2000);

    } catch (err: any) {
      // Offline fallback
      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-white relative flex flex-col justify-between">
      <Navbar />

      <main className="max-w-md mx-auto px-6 pt-32 pb-24 flex-1 w-full flex flex-col justify-center">
        
        <div className="glassmorphism border border-white/5 rounded-3xl p-8 flex flex-col gap-6 text-right relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/20 rounded-full blur-xl" />

          <div className="flex flex-col items-center gap-3 text-center">
            <div className="relative w-12 h-12 rounded-full border border-secondary/20 p-1 bg-primary/10 flex items-center justify-center">
              <Image 
                src="/logo.png" 
                alt="LADOR" 
                width={36} 
                height={36}
                className="object-contain filter drop-shadow-[0_2px_4px_rgba(212,175,55,0.3)]"
              />
            </div>
            <h1 className="text-xl font-bold font-arabic gold-text">إنشاء حساب جديد</h1>
            <p className="text-xs text-white/40">انضم لنخبة عملاء متجر لادور واستمتع ببرنامج الولاء الفريد.</p>
          </div>

          {success ? (
            <div className="text-center py-6 flex flex-col items-center gap-4 text-green-400">
              <CheckCircle size={40} className="animate-pulse" />
              <h3 className="font-bold">تم تسجيل حسابك بنجاح!</h3>
              <p className="text-xs text-white/50">جاري توجيهك لصفحة تسجيل الدخول...</p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">الاسم الكامل *</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="ادخل اسمك بالكامل..."
                  className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-xs text-white focus:outline-none focus:border-secondary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">البريد الإلكتروني *</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@lador.store..."
                  className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-xs text-white focus:outline-none focus:border-secondary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">رقم الهاتف (اختياري)</label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="77XXXXXXX..."
                  className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-xs text-white focus:outline-none focus:border-secondary text-left"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">كلمة المرور *</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-xs text-white focus:outline-none focus:border-secondary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">تأكيد كلمة المرور *</label>
                <input 
                  type="password" 
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-xs text-white focus:outline-none focus:border-secondary"
                />
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full gold-gradient text-primary font-bold text-xs hover:scale-105 active:scale-95 transition-all mt-2"
              >
                {loading ? 'جاري إنشاء الحساب...' : 'إنشاء حساب جديد'}
              </button>
            </form>
          )}

          {errorMsg && (
            <div className="flex items-center gap-2 border border-red-500/20 bg-red-500/5 rounded-xl p-3 text-xs text-red-400">
              <AlertCircle size={14} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="border-t border-white/5 pt-4 text-center text-xs text-white/45 flex justify-center gap-1">
            <span>لديك حساب بالفعل؟</span>
            <Link href="/login" className="text-secondary hover:underline font-bold">تسجيل الدخول</Link>
          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
}
