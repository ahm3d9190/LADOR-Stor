'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { User, ShoppingBag, LogOut, RefreshCw, Package, Calendar, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/store/useToast';
import { useCart } from '@/store/useCart';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface Order {
  id: string;
  created_at: string;
  total_amount: number;
  status: string;
  currency: string;
  items: any[];
}

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('ar');
  const router = useRouter();
  const { addToast } = useToast();
  const addItem = useCart((s) => s.addItem);

  useEffect(() => {
    setLang(localStorage.getItem('lador_lang') || 'ar');
    loadData();
  }, []);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace('/login'); return; }
    setUser(user);

    const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    setProfile(prof);

    const { data: ordersData } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    setOrders(ordersData || []);
    setLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    addToast(lang === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Logged out successfully');
    router.push('/');
  };

  const handleBuyAgain = (order: Order) => {
    if (order.items && order.items.length > 0) {
      order.items.forEach((item: any) => addItem(item, item.quantity || 1));
      addToast(lang === 'ar' ? 'تمت إضافة المنتجات إلى السلة!' : 'Products added to cart!');
      router.push('/cart');
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    confirmed: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    shipped: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    delivered: 'text-green-400 bg-green-400/10 border-green-400/20',
    cancelled: 'text-red-400 bg-red-400/10 border-red-400/20',
  };

  const statusLabels: Record<string, string> = {
    pending: lang === 'ar' ? 'قيد الانتظار' : 'Pending',
    confirmed: lang === 'ar' ? 'مؤكد' : 'Confirmed',
    shipped: lang === 'ar' ? 'تم الشحن' : 'Shipped',
    delivered: lang === 'ar' ? 'تم التسليم' : 'Delivered',
    cancelled: lang === 'ar' ? 'ملغى' : 'Cancelled',
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-secondary/30 border-t-secondary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <main className="pt-32 pb-20 px-6 max-w-4xl mx-auto">
        
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 mb-8 flex flex-col md:flex-row items-center gap-6 text-right"
        >
          <div className="relative w-24 h-24 rounded-full border-2 border-secondary/30 overflow-hidden shadow-[0_0_40px_rgba(212,175,55,0.2)] shrink-0">
            <Image src="/logo.png" alt="Profile" fill className="object-cover rounded-full" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-black gold-gradient-text">{profile?.full_name || user?.email?.split('@')[0]}</h1>
            <p className="text-white/40 text-sm mt-1">{user?.email}</p>
            <p className="text-secondary text-xs mt-2 capitalize">{profile?.role === 'admin' ? '⚡ مدير النظام' : '👑 عميل فاخر'}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all text-sm font-bold"
          >
            <LogOut size={16} />
            {lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}
          </button>
        </motion.div>

        {/* Orders */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black flex items-center gap-3">
              <ShoppingBag size={24} className="text-secondary" />
              {lang === 'ar' ? 'طلباتي السابقة' : 'My Orders'}
            </h2>
            <span className="text-white/30 text-sm">{orders.length} {lang === 'ar' ? 'طلب' : 'orders'}</span>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-20 text-white/30">
              <Package size={60} className="mx-auto mb-4 opacity-20" />
              <p>{lang === 'ar' ? 'لا توجد طلبات سابقة بعد.' : 'No orders yet.'}</p>
              <Link href="/collections" className="inline-block mt-6 bg-secondary text-black font-black px-8 py-3 rounded-full text-sm uppercase tracking-widest hover:scale-105 transition-all">
                {lang === 'ar' ? 'تسوق الآن' : 'Shop Now'}
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {orders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 hover:border-secondary/20 transition-all"
                >
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="text-right">
                      <p className="text-[10px] text-white/30 mb-1 flex items-center gap-2 justify-end">
                        <Calendar size={10} />
                        {new Date(order.created_at).toLocaleDateString('ar-YE')}
                      </p>
                      <p className="font-bold text-lg">
                        {order.total_amount?.toLocaleString()} {order.currency === 'SAR' ? 'ر.س' : 'ر.ي'}
                      </p>
                      <span className={`inline-block mt-2 text-[10px] font-bold px-3 py-1 rounded-full border ${statusColors[order.status] || 'text-white/40 bg-white/5 border-white/10'}`}>
                        {statusLabels[order.status] || order.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleBuyAgain(order)}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-secondary text-black font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-secondary/10"
                      >
                        <RefreshCw size={14} />
                        {lang === 'ar' ? 'طلب مجدداً' : 'Buy Again'}
                      </button>
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  {order.items && order.items.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/5 flex gap-3 overflow-x-auto">
                      {order.items.slice(0, 4).map((item: any, i: number) => (
                        <div key={i} className="relative w-12 h-12 rounded-xl overflow-hidden bg-white/5 border border-white/10 shrink-0">
                          {item.primary_image && (
                            <Image src={typeof item.primary_image === 'string' ? item.primary_image : item.primary_image?.image_path || ''} alt={item.name_ar || ''} fill className="object-cover" />
                          )}
                        </div>
                      ))}
                      {order.items.length > 4 && (
                        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xs text-white/40">
                          +{order.items.length - 4}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
