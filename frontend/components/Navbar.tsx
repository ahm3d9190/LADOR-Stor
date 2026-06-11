"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/store/useCart';
import { ShoppingBag, Search, User as UserIcon, Menu as MenuIcon, X, Globe, Camera, ChevronDown, Sparkles } from 'lucide-react';
import { useAuth } from '@/store/useAuth';
import { useToast } from '@/store/useToast';
import { supabase } from '@/lib/supabase';

export default function Navbar() {
  const { user, profile, checkUser, signOut } = useAuth();
  const { addToast } = useToast();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const cartItemsCount = useCart((state) => state.items.length);
  const [lang, setLang] = useState('ar');
  const [currency, setCurrency] = useState('YER');
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    setLang(localStorage.getItem('lador_lang') || 'ar');
    setCurrency(localStorage.getItem('lador_currency') || 'YER');
    
    checkUser();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') checkUser();
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  const toggleLang = () => {
    const newLang = lang === 'ar' ? 'en' : 'ar';
    setLang(newLang);
    localStorage.setItem('lador_lang', newLang);
    window.location.reload();
  };

  const changeCurrency = (curr: string) => {
    setCurrency(curr);
    localStorage.setItem('lador_currency', curr);
    setShowCurrencyDropdown(false);
    window.location.reload();
  };

  const handleSignOut = async () => {
    await signOut();
    addToast(lang === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Logged out successfully');
    window.location.href = '/';
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-black/80 backdrop-blur-xl py-4 shadow-2xl border-b border-white/5' : 'bg-transparent py-8'}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
        
        {/* Mobile Menu Toggle */}
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className="md:hidden text-white/80 hover:text-secondary transition-colors"
        >
          {isOpen ? <X size={24} /> : <MenuIcon size={24} />}
        </button>

        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-full border border-secondary/20 flex items-center justify-center bg-primary/20 group-hover:border-secondary/50 transition-all overflow-hidden">
             <Image 
                src="/logo.png" 
                alt="LADOR" 
                fill
                className="object-cover rounded-full"
              />
          </div>
          <span className="text-2xl tracking-tighter gold-text-premium hidden sm:block">LADOR</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-sm font-bold tracking-widest text-white/70 hover:text-secondary transition-all uppercase">
            {lang === 'ar' ? 'الرئيسية' : 'Home'}
          </Link>
          <Link href="/collections/mens-watches" className="text-sm font-bold tracking-widest text-white/70 hover:text-secondary transition-all uppercase">
            {lang === 'ar' ? 'ساعات رجالية' : "Men's Watches"}
          </Link>
          <Link href="/collections/womens-watches" className="text-sm font-bold tracking-widest text-white/70 hover:text-secondary transition-all uppercase">
            {lang === 'ar' ? 'ساعات نسائية' : "Women's Watches"}
          </Link>
          <Link href="/collections/womens-accessories" className="text-sm font-bold tracking-widest text-white/70 hover:text-secondary transition-all uppercase">
            {lang === 'ar' ? 'إكسسوارات نسائية' : "Women's Accessories"}
          </Link>
          <Link href="/track-order" className="text-sm font-bold tracking-widest text-white/70 hover:text-secondary transition-all uppercase">
            {lang === 'ar' ? 'تتبع الطلب' : 'Track Order'}
          </Link>
        </div>

        {/* Icons & Actions */}
        <div className="flex items-center gap-3">
          {/* Currency Switcher */}
          <div className="relative">
            <button 
              onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
              className="p-2 rxounded-xl bg-white/5 border border-white/10 text-[10px] font-black text-secondary hover:bg-white/10 transition-all flex items-center gap-1.5"
            >
              {currency}
              <ChevronDown size={10} />
            </button>
            {showCurrencyDropdown && (
              <div className="absolute top-full mt-2 right-0 w-24 bg-luxury-black border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50">
                {['YER', 'SAR', 'USD'].map(curr => (
                  <button 
                    key={curr}
                    onClick={() => changeCurrency(curr)}
                    className="w-full py-2 px-4 text-[10px] font-bold text-white/60 hover:bg-white/5 hover:text-secondary transition-all text-right border-b border-white/5 last:border-0"
                  >
                    {curr === 'YER' ? 'ريال يمني' : curr === 'SAR' ? 'ريال سعودي' : 'دولار أمريكي'}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button onClick={toggleLang} className="p-2.5 rounded-full hover:bg-white/5 text-white/60 hover:text-secondary transition-all flex items-center gap-2">
            <Globe size={18} />
            <span className="text-[10px] font-black uppercase text-secondary">{lang === 'ar' ? 'EN' : 'AR'}</span>
          </button>

          {/* Auth: Login or Profile Dropdown */}
          <div className="relative">
            {user ? (
              <>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="p-2.5 rounded-full text-secondary border border-secondary/30 bg-secondary/10 hover:bg-secondary/20 transition-all"
                >
                  <UserIcon size={20} />
                </button>
                {showProfileMenu && (
                  <div className="absolute top-full mt-3 right-0 w-52 bg-black/95 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50 text-right">
                    <div className="p-4 border-b border-white/5 bg-secondary/5">
                      <p className="text-[10px] text-white/40 mb-0.5">{lang === 'ar' ? 'مرحباً بك' : 'Welcome'}</p>
                      <p className="text-sm font-bold text-secondary truncate">{profile?.full_name || user.email}</p>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center justify-end gap-3 p-4 text-xs font-bold text-white/60 hover:bg-white/5 hover:text-secondary transition-all"
                    >
                      {lang === 'ar' ? 'ملفي الشخصي' : 'My Profile'}
                      <UserIcon size={14} />
                    </Link>
                    {profile?.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center justify-end gap-3 p-4 text-xs font-bold text-amber-400 hover:bg-amber-400/10 transition-all border-t border-white/5"
                      >
                        {lang === 'ar' ? 'لوحة التحكم' : 'Admin Panel'}
                        <Sparkles size={14} />
                      </Link>
                    )}
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center justify-end gap-3 p-4 text-xs font-bold text-red-400 hover:bg-red-400/10 transition-all border-t border-white/5"
                    >
                      {lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}
                      <X size={14} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white/70 hover:text-secondary hover:border-secondary/50 transition-all text-[11px] font-black uppercase tracking-wider"
              >
                <UserIcon size={14} />
                {lang === 'ar' ? 'دخول / تسجيل' : 'Login'}
              </Link>
            )}
          </div>

          <Link href="/request-product" className="hidden lg:flex group relative overflow-hidden px-6 py-2 rounded-full bg-secondary text-black font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-secondary/10">
            <span className="relative z-10 flex items-center gap-2">
               <Camera size={14} />
               {lang === 'ar' ? 'طلب خاص' : 'Request'}
            </span>
          </Link>

          <Link href="/cart" className="relative p-2.5 rounded-full border border-secondary/20 bg-primary/20 text-secondary hover:bg-secondary hover:text-primary transition-all duration-300">
            <ShoppingBag size={18} />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-secondary text-black text-[10px] font-black flex items-center justify-center rounded-full border-2 border-black">
                {cartItemsCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 top-[72px] bg-black/95 z-40 p-8 flex flex-col gap-8 animate-in slide-in-from-top duration-300 md:hidden text-right" dir="rtl">
          <Link href="/" onClick={() => setIsOpen(false)} className="text-2xl font-black">{lang === 'ar' ? 'الرئيسية' : 'Home'}</Link>
          <Link href="/collections/mens-watches" onClick={() => setIsOpen(false)} className="text-2xl font-black">{lang === 'ar' ? 'ساعات رجالية' : "Men's Watches"}</Link>
          <Link href="/collections/womens-watches" onClick={() => setIsOpen(false)} className="text-2xl font-black">{lang === 'ar' ? 'ساعات نسائية' : "Women's Watches"}</Link>
          <Link href="/collections/womens-accessories" onClick={() => setIsOpen(false)} className="text-2xl font-black">{lang === 'ar' ? 'إكسسوارات نسائية' : "Women's Accessories"}</Link>
          <Link href="/track-order" onClick={() => setIsOpen(false)} className="text-2xl font-black">{lang === 'ar' ? 'تتبع الطلب' : 'Track Order'}</Link>
          <Link href="/request-product" onClick={() => setIsOpen(false)} className="text-2xl font-black text-secondary flex items-center gap-3">
             <Camera size={24} />
             {lang === 'ar' ? 'طلب خاص' : 'Special Request'}
          </Link>
        </div>
      )}
    </nav>
  );
}
