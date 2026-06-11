'use client';

import React, { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  DollarSign
} from 'lucide-react';
import { motion } from 'framer-motion';

const ICON_MAP: any = {
  'إجمالي الإيرادات': DollarSign,
  'الطلبات النشطة': ShoppingBag,
  'إجمالي العملاء': Users,
  'نسبة التحويل': ArrowUpRight,
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setStats(data.stats);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-20 text-center text-white/50 animate-pulse uppercase tracking-widest text-sm font-bold">جاري تهيئة مركز التحكم...</div>;

  return (
    <div className="space-y-12">
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 text-right" dir="rtl">
        <div>
          <h1 className="text-4xl font-black mb-2 tracking-tight">لوحة القيادة</h1>
          <p className="text-white/40">مقاييس الأداء المباشرة لمتجر لادور الفاخر.</p>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = ICON_MAP[stat.name] || TrendingUp;
          return (
            <motion.div
                key={stat.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-[32px] bg-white/[0.03] border border-white/5 hover:border-secondary/20 transition-all duration-500 group relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 blur-[40px] rounded-full translate-x-12 -translate-y-12" />
                
                <div className="flex items-start justify-between mb-4 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-secondary/10 transition-colors">
                    <Icon size={24} className="text-white/40 group-hover:text-secondary transition-colors" />
                </div>
                <div className={cn(
                    "flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full",
                    stat.trend === 'up' ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                )}>
                    {stat.trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {stat.change}
                </div>
                </div>

                <div className="relative z-10 text-right" dir="rtl">
                <p className="text-white/30 text-[10px] font-black uppercase tracking-widest mb-1">{stat.name}</p>
                <h3 className="text-2xl font-black tracking-tight text-white">{stat.value}</h3>
                </div>
            </motion.div>
          );
        })}
      </section>

      {/* Charts & Activity */}
       <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 p-8 rounded-[40px] bg-white/[0.03] border border-white/5 min-h-[400px] flex flex-col text-right" dir="rtl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black uppercase tracking-widest">إحصائيات الإيرادات</h3>
          </div>
          <div className="flex-1 flex items-end gap-3 px-4">
             {[40, 60, 45, 80, 50, 90, 70, 85, 60, 95, 75, 80].map((h, i) => (
               <div key={i} className="flex-1 group relative">
                 <div 
                   style={{ height: `${h}%` }} 
                   className="w-full bg-white/5 group-hover:bg-secondary/40 rounded-t-xl transition-all duration-500 cursor-pointer"
                 />
               </div>
             ))}
          </div>
        </div>

        <div className="p-8 rounded-[40px] bg-white/[0.03] border border-white/5 flex flex-col text-right" dir="rtl">
          <h3 className="text-xl font-black uppercase tracking-widest mb-8">الأحداث المباشرة</h3>
          <div className="space-y-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="flex gap-4 items-start group flex-row-reverse">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:border-secondary/20 border border-transparent transition-all">
                  <Clock size={16} className="text-white/20 group-hover:text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-white/80">
                    تم معالجة طلب جديد <span className="text-secondary font-bold">#LDR-992</span> بنجاح.
                  </p>
                  <p className="text-[10px] text-white/20 uppercase font-black mt-1">مباشر · قبل دقيقتين</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
