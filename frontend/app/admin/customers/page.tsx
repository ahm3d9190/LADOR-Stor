"use client";

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Mail, 
  Phone, 
  MapPin, 
  Star, 
  MoreVertical,
  Eye,
  Trash2,
  X,
  MessageSquare,
  ShoppingBag,
  Loader2,
  CheckCircle,
  AlertCircle,
  User,
  Calendar,
  DollarSign,
  Crown,
  Medal,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Customer = {
  id: string;
  full_name?: string;
  name?: string;
  email?: string;
  phone?: string;
  city?: string;
  created_at?: string;
  orders_count?: number;
  total_spent?: number;
};

type Toast = { id: number; message: string; type: 'success' | 'error' };

function getTier(spent: number) {
  if (spent >= 5000) return { name: 'بلاتيني', icon: Crown, color: 'bg-purple-500/10 text-purple-400', border: 'border-purple-500/20' };
  if (spent >= 2000) return { name: 'ذهبي', icon: Medal, color: 'bg-secondary/10 text-secondary', border: 'border-secondary/20' };
  if (spent >= 500)  return { name: 'فضي', icon: Award, color: 'bg-white/10 text-white/60', border: 'border-white/10' };
  return { name: 'عادي', icon: User, color: 'bg-white/5 text-white/30', border: 'border-white/5' };
}

export default function CustomersAdmin() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const fetchCustomers = async () => {
    setLoading(true);
    // Try 'profiles' table first, then fallback to 'users'
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (data && data.length > 0) {
      setCustomers(data);
    } else {
      // fallback to users table
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
      if (userData) setCustomers(userData);
    }
    setLoading(false);
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا العميل؟')) return;
    setMenuOpen(null);
    const { error } = await supabase.from('profiles').delete().eq('id', id);
    if (error) {
      showToast('فشل في حذف العميل', 'error');
    } else {
      setCustomers(prev => prev.filter(c => c.id !== id));
      showToast('تم حذف العميل بنجاح', 'success');
    }
  };

  const getName = (c: Customer) => c.full_name || c.name || 'عميل';
  const getInitial = (c: Customer) => (getName(c))[0] || 'ع';

  const filtered = customers.filter(c =>
    getName(c).includes(searchTerm) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone?.includes(searchTerm)
  );

  // Stats
  const totalSpent    = customers.reduce((a, c) => a + (c.total_spent || 0), 0);
  const avgOrders     = customers.length ? (customers.reduce((a, c) => a + (c.orders_count || 0), 0) / customers.length).toFixed(1) : '0';
  const platinum      = customers.filter(c => (c.total_spent || 0) >= 5000).length;

  return (
    <div className="space-y-8 text-right" dir="rtl">

      {/* Toasts */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold shadow-2xl backdrop-blur-xl pointer-events-auto ${
                t.type === 'success' ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400' : 'bg-red-500/20 border border-red-500/30 text-red-400'
              }`}
            >
              {t.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">إدارة العملاء</h1>
          <p className="text-white/40 text-sm mt-1">
            {customers.length} عميل مسجل · تحكم كامل بقاعدة العملاء
          </p>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'إجمالي العملاء', value: customers.length, icon: Users, color: 'text-sky-400' },
          { label: 'إجمالي الإنفاق', value: `${totalSpent.toLocaleString()} ر.ي`, icon: DollarSign, color: 'text-secondary' },
          { label: 'متوسط الطلبات', value: avgOrders, icon: ShoppingBag, color: 'text-emerald-400' },
          { label: 'عملاء بلاتيني', value: platinum, icon: Crown, color: 'text-purple-400' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="p-5 rounded-2xl bg-white/[0.02] border border-white/5"
          >
            <stat.icon size={20} className={`mb-3 ${stat.color}`} />
            <p className="text-xl font-black text-white">{stat.value}</p>
            <p className="text-[11px] text-white/30 mt-1 uppercase tracking-wider">{stat.label}</p>
          </motion.div>
        ))}
      </section>

      {/* Search */}
      <section className="relative group">
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-secondary transition-colors" size={20} />
        <input 
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ابحث عن عميل بالاسم أو البريد أو الهاتف..."
          className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pr-12 pl-4 focus:outline-none focus:border-secondary/30 focus:bg-white/10 transition-all font-medium"
        />
      </section>

      {/* Table */}
      <section className="bg-luxury-black border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative min-h-[400px]">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Loader2 className="text-secondary animate-spin mb-4" size={40} />
            <p className="text-white/40 text-sm">جاري تحميل بيانات العملاء...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-white/20">
            <Users size={48} className="mb-4" />
            <p className="text-lg font-bold">{searchTerm ? 'لا توجد نتائج' : 'لا يوجد عملاء بعد'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">العميل</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">التصنيف</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">الطلبات</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">الإنفاق</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">التاريخ</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40 text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((customer) => {
                  const tier = getTier(customer.total_spent || 0);
                  const TierIcon = tier.icon;
                  return (
                    <tr key={customer.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary/30 to-secondary/10 border border-secondary/20 flex items-center justify-center font-bold text-secondary text-sm flex-shrink-0">
                            {getInitial(customer)}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm">{getName(customer)}</span>
                            <span className="text-[11px] text-white/30" dir="ltr">{customer.email || '—'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${tier.color} ${tier.border}`}>
                          <TierIcon size={10} />
                          {tier.name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">{customer.orders_count || 0}</td>
                      <td className="px-6 py-4 font-bold text-white">{(customer.total_spent || 0).toLocaleString()} ر.ي</td>
                      <td className="px-6 py-4 text-xs text-white/40">
                        {customer.created_at ? new Date(customer.created_at).toLocaleDateString('ar-YE') : '—'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity justify-start relative">
                          <button
                            onClick={() => setSelectedCustomer(customer)}
                            className="p-2.5 hover:bg-white/5 rounded-xl text-white/30 hover:text-white transition-all"
                            title="عرض التفاصيل"
                          >
                            <Eye size={16} />
                          </button>
                          {customer.email && (
                            <a
                              href={`mailto:${customer.email}`}
                              className="p-2.5 hover:bg-secondary/10 rounded-xl text-white/30 hover:text-secondary transition-all"
                              title="إرسال بريد"
                            >
                              <Mail size={16} />
                            </a>
                          )}
                          {customer.phone && (
                            <a
                              href={`https://wa.me/${customer.phone}`}
                              target="_blank"
                              className="p-2.5 hover:bg-green-500/10 rounded-xl text-white/30 hover:text-green-400 transition-all"
                              title="واتساب"
                            >
                              <MessageSquare size={16} />
                            </a>
                          )}
                          <button
                            onClick={() => handleDelete(customer.id)}
                            className="p-2.5 hover:bg-red-500/10 rounded-xl text-white/30 hover:text-red-400 transition-all"
                            title="حذف"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Customer Detail Modal */}
      <AnimatePresence>
        {selectedCustomer && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg" dir="rtl">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: 'spring', damping: 25 }}
              className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-[32px] p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <button onClick={() => setSelectedCustomer(null)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all">
                  <X size={20} />
                </button>
                <h2 className="text-lg font-bold">بطاقة العميل</h2>
              </div>

              {/* Avatar */}
              <div className="flex flex-col items-center gap-3 mb-8">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-secondary/40 to-secondary/10 border-2 border-secondary/20 flex items-center justify-center font-bold text-secondary text-2xl shadow-xl shadow-secondary/10">
                  {getInitial(selectedCustomer)}
                </div>
                <div className="text-center">
                  <p className="text-xl font-black">{getName(selectedCustomer)}</p>
                  {(() => {
                    const tier = getTier(selectedCustomer.total_spent || 0);
                    const TierIcon = tier.icon;
                    return (
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold mt-2 border ${tier.color} ${tier.border}`}>
                        <TierIcon size={10} /> {tier.name}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Info */}
              <div className="space-y-3">
                {[
                  { icon: Mail, label: 'البريد الإلكتروني', value: selectedCustomer.email, dir: 'ltr' },
                  { icon: Phone, label: 'رقم الهاتف', value: selectedCustomer.phone, dir: 'ltr' },
                  { icon: MapPin, label: 'المدينة', value: selectedCustomer.city },
                  { icon: Calendar, label: 'تاريخ التسجيل', value: selectedCustomer.created_at ? new Date(selectedCustomer.created_at).toLocaleDateString('ar-YE') : null },
                  { icon: ShoppingBag, label: 'عدد الطلبات', value: `${selectedCustomer.orders_count || 0} طلب` },
                  { icon: DollarSign, label: 'إجمالي الإنفاق', value: `${(selectedCustomer.total_spent || 0).toLocaleString()} ر.ي` },
                ].map(({ icon: Icon, label, value, dir }) => value && (
                  <div key={label} className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                    <Icon size={16} className="text-secondary flex-shrink-0" />
                    <div className="flex flex-col flex-1" dir={dir as any}>
                      <span className="text-[10px] text-white/30 uppercase tracking-widest">{label}</span>
                      <span className="text-sm font-medium text-white mt-0.5">{value}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-6">
                {selectedCustomer.email && (
                  <a href={`mailto:${selectedCustomer.email}`} className="flex-1 py-3 rounded-2xl bg-secondary/10 text-secondary border border-secondary/20 font-bold text-sm flex items-center justify-center gap-2 hover:bg-secondary/20 transition-all">
                    <Mail size={16} /> مراسلة
                  </a>
                )}
                {selectedCustomer.phone && (
                  <a href={`https://wa.me/${selectedCustomer.phone}`} target="_blank" className="flex-1 py-3 rounded-2xl bg-green-500/10 text-green-400 border border-green-500/20 font-bold text-sm flex items-center justify-center gap-2 hover:bg-green-500/20 transition-all">
                    <MessageSquare size={16} /> واتساب
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
