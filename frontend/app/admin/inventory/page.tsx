"use client";

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Search, 
  ArrowUpRight, 
  AlertTriangle, 
  Package, 
  ShieldAlert,
  RefreshCcw,
  Edit2,
  Trash2,
  Loader2,
  X,
  Save
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase Client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function InventoryAdmin() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [adjustQuantity, setAdjustQuantity] = useState(0);
  const [updateLoading, setUpdateLoading] = useState(false);

  // Fetch Inventory (from Products Table)
  const fetchInventory = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('stock_quantity', { ascending: true });
    
    if (data) setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // Handle Adjustment
  const handleAdjustStock = async () => {
    if (!selectedProduct) return;
    setUpdateLoading(true);

    const { error } = await supabase
      .from('products')
      .update({ stock_quantity: adjustQuantity })
      .eq('id', selectedProduct.id);

    if (error) {
      alert('فشل في تحديث المخزون');
    } else {
      setShowAdjustModal(false);
      fetchInventory();
    }
    setUpdateLoading(false);
  };

  // Delete Product from Inventory
  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا الصنف من المخزون نهائياً؟')) return;

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      alert('فشل في الحذف');
    } else {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const stats = {
    total: products.length,
    low: products.filter(p => p.stock_quantity > 0 && p.stock_quantity <= 5).length,
    out: products.filter(p => p.stock_quantity === 0).length,
    value: products.reduce((acc, p) => acc + (p.price * p.stock_quantity), 0)
  };

  const filtered = products.filter(p => 
    p.name_ar?.includes(searchTerm) || 
    p.sku?.includes(searchTerm)
  );

  return (
    <div className="space-y-12 text-right" dir="rtl">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">إدارة المخزون والعمليات</h1>
          <p className="text-white/40 text-sm mt-1">مراقبة حية للمخزون وإدارة سلسلة التوريد لمتجر لادور.</p>
        </div>
        <button onClick={fetchInventory} className="bg-white/5 border border-white/10 hover:bg-white/10 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all">
          <RefreshCcw size={18} className={loading ? "animate-spin" : ""} />
          تحديث البيانات
        </button>
      </section>

      {/* Stats Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-3xl bg-luxury-black border border-white/5">
            <Package size={20} className="text-white mb-4" />
            <p className="text-white/40 text-[11px] uppercase font-black tracking-widest">إجمالي الأصناف</p>
            <h3 className="text-2xl font-bold mt-1">{stats.total}</h3>
          </div>
          <div className="p-6 rounded-3xl bg-luxury-black border border-white/5">
            <AlertTriangle size={20} className="text-amber-500 mb-4" />
            <p className="text-white/40 text-[11px] uppercase font-black tracking-widest">مخزون منخفض</p>
            <h3 className="text-2xl font-bold mt-1 text-amber-500">{stats.low}</h3>
          </div>
          <div className="p-6 rounded-3xl bg-luxury-black border border-white/5">
            <ShieldAlert size={20} className="text-red-500 mb-4" />
            <p className="text-white/40 text-[11px] uppercase font-black tracking-widest">نفذ المخزون</p>
            <h3 className="text-2xl font-bold mt-1 text-red-500">{stats.out}</h3>
          </div>
          <div className="p-6 rounded-3xl bg-luxury-black border border-white/5">
            <BarChart3 size={20} className="text-secondary mb-4" />
            <p className="text-white/40 text-[11px] uppercase font-black tracking-widest">قيمة المخزون</p>
            <h3 className="text-2xl font-bold mt-1 text-secondary">{stats.value.toLocaleString()} ر.ي</h3>
          </div>
      </section>

      {/* Inventory Table */}
      <section className="bg-luxury-black border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative min-h-[400px]">
        {loading ? (
             <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm z-10">
                <Loader2 className="text-secondary animate-spin" size={40} />
             </div>
        ) : (
          <>
            <div className="p-6 border-b border-white/5 bg-white/[0.01]">
              <div className="relative max-w-sm group">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={18} />
                  <input 
                      type="text" 
                      placeholder="بحث سريع برقم SKU أو الاسم..." 
                      className="w-full bg-black/40 border border-white/5 rounded-xl py-3 pr-12 pl-4 focus:outline-none focus:border-secondary/30 transition-all text-sm"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">المنتج</th>
                    <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">الكود (SKU)</th>
                    <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">الحالي</th>
                    <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40 text-left">الإجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="px-6 py-5 font-bold text-sm">{item.name_ar}</td>
                      <td className="px-6 py-5 text-sm font-mono text-white/60">{item.sku || 'N/A'}</td>
                      <td className="px-6 py-5">
                        <span className={`text-sm font-bold ${item.stock_quantity <= 5 ? (item.stock_quantity === 0 ? 'text-red-500' : 'text-amber-500') : 'text-emerald-500'}`}>
                            {item.stock_quantity === 0 ? 'نفذ المخزون' : `${item.stock_quantity} قطعة`}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-left">
                        <div className="flex items-center gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => { setSelectedProduct(item); setAdjustQuantity(item.stock_quantity); setShowAdjustModal(true); }} className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-secondary transition-all">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-white/40 hover:text-red-500 transition-all">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Adjust Modal */}
      <AnimatePresence>
        {showAdjustModal && selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-md bg-luxury-black border border-white/10 rounded-3xl p-8 shadow-2xl">
                <button onClick={() => setShowAdjustModal(false)} className="absolute top-6 left-6 text-white/40 hover:text-white"><X size={24} /></button>
                <h2 className="text-xl font-bold mb-6">تعديل المخزون: {selectedProduct.name_ar}</h2>
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase text-white/20 font-black">الكمية الجديدة في المستودع</label>
                        <input 
                          type="number" 
                          value={adjustQuantity}
                          onChange={(e) => setAdjustQuantity(Number(e.target.value))}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-center text-2xl font-bold outline-none focus:border-secondary transition-all" 
                        />
                    </div>
                    <button onClick={handleAdjustStock} disabled={updateLoading} className="w-full py-4 rounded-2xl bg-secondary text-luxury-black font-bold flex items-center justify-center gap-3 transition-all hover:scale-105">
                        {updateLoading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                        حفظ التعديلات
                    </button>
                </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
