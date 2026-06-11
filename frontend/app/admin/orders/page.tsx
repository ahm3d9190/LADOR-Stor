"use client";

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Eye, 
  Truck, 
  CheckCircle, 
  Clock, 
  XCircle,
  CreditCard,
  MapPin,
  Calendar,
  Trash2,
  Loader2,
  Edit,
  Save,
  X,
  Package,
  User,
  Phone,
  DollarSign,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Order = {
  id: number;
  customer_name?: string;
  user_id?: string;
  phone?: string;
  total_amount?: number;
  status?: string;
  shipping_address?: string;
  payment_method?: string;
  notes?: string;
  created_at?: string;
  items?: any[];
};

type Toast = { id: number; message: string; type: 'success' | 'error' };

const STATUS_LIST = [
  { value: 'مراجعة الدفع', icon: CreditCard, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  { value: 'قيد المعالجة', icon: Clock, color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  { value: 'جاري الشحن', icon: Truck, color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  { value: 'تم التوصيل', icon: CheckCircle, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  { value: 'ملغي', icon: XCircle, color: 'bg-red-500/10 text-red-400 border-red-500/20' },
];

function getStatus(status: string) {
  return STATUS_LIST.find(s => s.value === status) || STATUS_LIST[0];
}

export default function OrdersAdmin() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('الكل');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const showToast = (message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const fetchOrders = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setOrders(data);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) {
      showToast('فشل في حذف الطلب', 'error');
    } else {
      setOrders(prev => prev.filter(o => o.id !== id));
      showToast('تم حذف الطلب بنجاح', 'success');
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return;
    setUpdateLoading(true);
    const { error } = await supabase
      .from('orders')
      .update({ status: selectedOrder.status })
      .eq('id', selectedOrder.id);
    if (error) {
      showToast('فشل في تحديث حالة الطلب', 'error');
    } else {
      showToast('تم تحديث الحالة بنجاح ✓', 'success');
      setIsEditOpen(false);
      fetchOrders();
    }
    setUpdateLoading(false);
  };

  const filtered = orders.filter(o => {
    const matchSearch = 
      String(o.id).includes(searchTerm) ||
      o.customer_name?.includes(searchTerm) ||
      o.phone?.includes(searchTerm);
    const matchStatus = filterStatus === 'الكل' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // Quick stats
  const totalRevenue = orders.filter(o => o.status !== 'ملغي').reduce((a, o) => a + (o.total_amount || 0), 0);
  const pendingCount = orders.filter(o => o.status === 'قيد المعالجة' || o.status === 'مراجعة الدفع').length;
  const deliveredCount = orders.filter(o => o.status === 'تم التوصيل').length;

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
              {t.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">إدارة الطلبات</h1>
          <p className="text-white/40 text-sm mt-1">
            {orders.length} طلب · إجمالي الإيرادات {totalRevenue.toLocaleString()} ر.ي
          </p>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'إجمالي الطلبات', value: orders.length, icon: ShoppingBag, color: 'text-sky-400' },
          { label: 'الإيرادات', value: `${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-secondary' },
          { label: 'قيد المعالجة', value: pendingCount, icon: Clock, color: 'text-amber-400' },
          { label: 'تم التوصيل', value: deliveredCount, icon: CheckCircle, color: 'text-emerald-400' },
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

      {/* Search & Filter */}
      <section className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-secondary transition-colors" size={20} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث برقم الطلب، العميل، الهاتف..."
            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pr-12 pl-4 focus:outline-none focus:border-secondary/30 focus:bg-white/10 transition-all font-medium"
          />
        </div>
        <div className="relative">
          <Filter className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white/5 border border-white/5 rounded-2xl py-4 pr-10 pl-8 focus:outline-none focus:border-secondary/30 transition-all appearance-none cursor-pointer text-sm font-medium min-w-[180px]"
          >
            <option>الكل</option>
            {STATUS_LIST.map(s => <option key={s.value}>{s.value}</option>)}
          </select>
          <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={16} />
        </div>
      </section>

      {/* Orders Table */}
      <section className="bg-luxury-black border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative min-h-[400px]">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Loader2 className="text-secondary animate-spin mb-4" size={40} />
            <p className="text-white/40 text-sm">جاري تحميل الطلبات...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-white/20">
            <Package size={48} className="mb-4" />
            <p className="text-lg font-bold">لا توجد طلبات</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">الطلب</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">العميل</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">الإجمالي</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">الحالة</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">التاريخ</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40 text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((order) => {
                  const statusInfo = getStatus(order.status || '');
                  const StatusIcon = statusInfo.icon;
                  return (
                    <tr key={order.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-5">
                        <span className="font-bold text-sm tracking-tight text-secondary">#LDR-{order.id}</span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-medium text-sm text-white">{order.customer_name || 'عميل'}</span>
                          {order.phone && <span className="text-[11px] text-white/30" dir="ltr">{order.phone}</span>}
                        </div>
                      </td>
                      <td className="px-6 py-5 font-bold">{order.total_amount?.toLocaleString()} ر.ي</td>
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusInfo.color}`}>
                          <StatusIcon size={12} />
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-xs text-white/40">
                        {order.created_at ? new Date(order.created_at).toLocaleDateString('ar-YE') : '—'}
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity justify-start">
                          <button 
                            onClick={() => { setSelectedOrder(order); setIsDetailOpen(true); }}
                            className="p-2.5 hover:bg-white/5 rounded-xl text-white/30 hover:text-white transition-all"
                            title="عرض التفاصيل"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            onClick={() => { setSelectedOrder({...order}); setIsEditOpen(true); }}
                            className="p-2.5 hover:bg-secondary/10 rounded-xl text-white/30 hover:text-secondary transition-all"
                            title="تعديل الحالة"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(order.id)}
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

      {/* ===== ORDER DETAIL MODAL ===== */}
      <AnimatePresence>
        {isDetailOpen && selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg" dir="rtl">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: 'spring', damping: 25 }}
              className="w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between p-8 pb-6 border-b border-white/5">
                <button onClick={() => setIsDetailOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all">
                  <X size={20} />
                </button>
                <div className="text-right">
                  <h2 className="text-xl font-bold">تفاصيل الطلب</h2>
                  <p className="text-secondary text-sm font-bold mt-0.5">#LDR-{selectedOrder.id}</p>
                </div>
              </div>

              <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                {/* Status */}
                {(() => {
                  const s = getStatus(selectedOrder.status || '');
                  const SIcon = s.icon;
                  return (
                    <div className={`flex items-center gap-3 p-4 rounded-2xl border ${s.color}`}>
                      <SIcon size={20} />
                      <div>
                        <p className="font-black text-sm">الحالة الحالية</p>
                        <p className="text-xs opacity-70">{selectedOrder.status}</p>
                      </div>
                    </div>
                  );
                })()}

                {/* Customer Info */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white/30">بيانات العميل</h3>
                  {[
                    { icon: User, label: 'الاسم', value: selectedOrder.customer_name },
                    { icon: Phone, label: 'الهاتف', value: selectedOrder.phone, dir: 'ltr' },
                    { icon: MapPin, label: 'العنوان', value: selectedOrder.shipping_address },
                    { icon: CreditCard, label: 'طريقة الدفع', value: selectedOrder.payment_method },
                  ].map(({ icon: Icon, label, value, dir }) => value && (
                    <div key={label} className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                      <Icon size={16} className="text-secondary flex-shrink-0" />
                      <div className="flex flex-col" dir={dir as any}>
                        <span className="text-[10px] text-white/30 uppercase tracking-widest">{label}</span>
                        <span className="text-sm font-medium text-white mt-0.5">{value}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Meta */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white/30">تفاصيل المبلغ</h3>
                  <div className="p-5 rounded-2xl bg-secondary/5 border border-secondary/10">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-black text-secondary">{selectedOrder.total_amount?.toLocaleString()} ر.ي</span>
                      <span className="text-xs text-white/40">الإجمالي الكلي</span>
                    </div>
                    {selectedOrder.created_at && (
                      <p className="text-xs text-white/30 mt-2">
                        {new Date(selectedOrder.created_at).toLocaleString('ar-YE')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Notes */}
                {selectedOrder.notes && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-black uppercase tracking-widest text-white/30">ملاحظات العميل</h3>
                    <p className="text-sm text-white/60 p-4 rounded-2xl bg-white/[0.02] border border-white/5 leading-relaxed">{selectedOrder.notes}</p>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-white/5">
                <button
                  onClick={() => { setIsDetailOpen(false); setSelectedOrder({...selectedOrder}); setIsEditOpen(true); }}
                  className="w-full py-4 rounded-2xl bg-secondary text-luxury-black font-bold flex items-center justify-center gap-2 hover:bg-secondary-light transition-all shadow-lg shadow-secondary/20"
                >
                  <Edit size={18} /> تحديث حالة الطلب
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===== EDIT STATUS MODAL ===== */}
      <AnimatePresence>
        {isEditOpen && selectedOrder && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg" dir="rtl">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: 'spring', damping: 25 }}
              className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-[32px] p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <button onClick={() => setIsEditOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all">
                  <X size={20} />
                </button>
                <div className="text-right">
                  <h2 className="text-xl font-bold">تحديث حالة الطلب</h2>
                  <p className="text-secondary text-sm mt-0.5">#LDR-{selectedOrder.id}</p>
                </div>
              </div>

              <div className="space-y-3">
                {STATUS_LIST.map(s => {
                  const SIcon = s.icon;
                  const isActive = selectedOrder.status === s.value;
                  return (
                    <button
                      key={s.value}
                      onClick={() => setSelectedOrder({...selectedOrder, status: s.value})}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-right ${
                        isActive 
                          ? `${s.color} scale-[1.02]` 
                          : 'bg-white/[0.02] border-white/5 text-white/40 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <SIcon size={20} />
                      <span className="font-bold text-sm flex-1">{s.value}</span>
                      {isActive && <CheckCircle2 size={18} />}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-4 mt-8">
                <button onClick={() => setIsEditOpen(false)} className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-white/40 hover:text-white font-bold text-sm transition-all">
                  إلغاء
                </button>
                <button
                  onClick={handleUpdateStatus}
                  disabled={updateLoading}
                  className="flex-[2] py-4 rounded-2xl bg-secondary text-luxury-black font-bold flex items-center justify-center gap-2 hover:bg-secondary-light disabled:opacity-50 transition-all shadow-lg shadow-secondary/20"
                >
                  {updateLoading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  حفظ الحالة
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
