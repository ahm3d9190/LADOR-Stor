"use client";

import React, { useState, useEffect } from 'react';
import { 
  Gift, 
  Plus, 
  Search, 
  Calendar, 
  Tag, 
  Trash2, 
  Copy,
  Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase Client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function CouponsAdmin() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch Coupons
  const fetchCoupons = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setCoupons(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  // Delete Coupon
  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا الكوبون نهائياً؟')) return;

    const { error } = await supabase
      .from('coupons')
      .delete()
      .eq('id', id);

    if (error) {
      alert('فشل في حذف الكوبون');
    } else {
      setCoupons(coupons.filter(c => c.id !== id));
    }
  };

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">التسويق والكوبونات</h1>
          <p className="text-white/40 text-sm mt-1">إنشاء وإدارة العروض الترويجية وأكواد الخصم لمتجر لادور.</p>
        </div>
        <button className="bg-secondary text-luxury-black hover:bg-secondary-light px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-secondary/10">
          <Plus size={20} />
          إنشاء كوبون جديد
        </button>
      </section>

      {/* Coupon Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative min-h-[400px]">
        {loading ? (
             <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm z-10">
                <Loader2 className="text-secondary animate-spin" size={40} />
             </div>
        ) : (
          coupons.map((coupon, i) => (
            <motion.div
              key={coupon.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="group relative bg-luxury-black border border-white/5 rounded-[32px] p-8 hover:border-secondary/20 transition-all duration-500 overflow-hidden"
            >
              <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-black rounded-full border border-white/5" />
              <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-black rounded-full border border-white/5" />
              <div className="absolute top-1/2 left-4 right-4 h-px border-t border-dashed border-white/10 -translate-y-1/2" />

              <div className="flex justify-between items-start mb-12">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-secondary/10 transition-colors">
                  <Gift size={24} className="text-white/20 group-hover:text-secondary transition-colors" />
                </div>
                <span className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                  coupon.status === 'نشط' ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                )}>
                  {coupon.status || 'نشط'}
                </span>
              </div>

              <div className="space-y-4 mb-12 text-right">
                  <div className="flex items-center justify-between flex-row-reverse">
                      <h3 className="text-2xl font-black tracking-tighter text-white group-hover:text-secondary transition-colors uppercase">{coupon.code}</h3>
                      <button onClick={() => navigator.clipboard.writeText(coupon.code)} title="نسخ الكود" className="text-white/20 hover:text-white transition-colors">
                          <Copy size={16} />
                      </button>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-medium text-white/40 flex-row-reverse">
                      <span className="flex items-center gap-1"><Tag size={12} /> {coupon.discount_type === 'percentage' ? 'نسبة' : 'خصم مباشر'}</span>
                      <span className="flex items-center gap-1"><Calendar size={12} /> انتهاء: {coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString('ar-YE') : 'دائم'}</span>
                  </div>
              </div>

              <div className="flex items-center justify-between pt-4 flex-row-reverse">
                  <div className="flex flex-col text-right">
                      <span className="text-[10px] text-white/20 uppercase font-bold tracking-widest">قيمة الخصم</span>
                      <span className="text-xl font-bold text-white tracking-widest">{coupon.discount_value}{coupon.discount_type === 'percentage' ? '%' : ' ر.ي'}</span>
                  </div>
              </div>

              <div className="absolute top-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleDelete(coupon.id)} title="حذف" className="p-2 bg-black/40 hover:bg-red-500/10 text-white/40 hover:text-red-500 rounded-lg backdrop-blur-md border border-white/5 transition-all">
                      <Trash2 size={16} />
                  </button>
              </div>
            </motion.div>
          ))
        )}
      </section>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
