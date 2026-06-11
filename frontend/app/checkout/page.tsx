"use client";

import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  MapPin, 
  CreditCard, 
  ChevronRight, 
  ShieldCheck, 
  Truck, 
  BadgeCheck,
  ChevronLeft,
  XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { cn } from '@/lib/utils';
import { useCheckout } from '@/hooks/useCheckout';
import { useCart } from '@/store/useCart';
import Navbar from '@/components/Navbar';

const paymentMethods = [
  { id: 'COD', name_ar: 'الدفع عند الاستلام', name_en: 'Cash on Delivery', description_ar: 'ادفع عند استلام طلبك', description_en: 'Pay when you receive your order', icon: Truck },
  { id: 'Jeeb', name_ar: 'جيب (Jeeb)', name_en: 'Jeeb Wallet', description_ar: 'الدفع عبر محفظة جيب', description_en: 'Pay via Jeeb QR or Transfer', icon: CreditCard },
  { id: 'Kuraimi', name_ar: 'بنك الكريمي', name_en: 'Kuraimi Bank', description_ar: 'تحويل بنكي أو إم فلوس', description_en: 'Bank transfer or M-Flous', icon: BadgeCheck },
];

export default function CheckoutPage() {
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [lang, setLang] = useState('ar');
  const router = useRouter();
  const { items, getTotals, clearCart } = useCart();
  const { placeOrder, loading, error } = useCheckout();
  const { subtotal, total, shipping } = getTotals();

  const [formData, setFormData] = useState({
    recipient_name: '',
    recipient_phone: '',
    governorate: 'Aden',
    district: '',
    street_address: '',
    notes: ''
  });

  useEffect(() => {
    setLang(localStorage.getItem('lador_lang') || 'ar');
    const token = localStorage.getItem('lador_token');
    if (!token) {
      router.push('/login?redirect=/checkout');
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async () => {
    const orderData = {
        items: items.map(item => ({
            product_id: item.product.id,
            quantity: item.quantity
        })),
        ...formData,
        payment_method: paymentMethod
    };

    await placeOrder(orderData);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-arabic">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 lg:px-12 pt-40 pb-24 flex-1 w-full relative z-10">
        <div className="flex items-center gap-4 mb-12 justify-end">
            <h1 className="text-4xl font-black gold-gradient-text">
               {lang === 'ar' ? 'إتمام الطلب' : 'Checkout'}
            </h1>
            <Link href="/cart" className="text-white/40 hover:text-white transition-colors">
                <ChevronRight size={32} />
            </Link>
        </div>

        {error && (
            <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-bold flex items-center gap-3 text-right justify-end">
                <span>{error}</span>
                <XCircle size={18} />
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Summary Sidebar */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <section className="bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8 sticky top-40">
                <h3 className="text-xl font-black border-b border-white/10 pb-6 mb-6 text-right">
                  {lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
                </h3>
                
                <div className="space-y-6 mb-8 max-h-60 overflow-y-auto pr-2">
                    {items.map((item) => (
                        <div key={item.product.id} className="flex gap-4 items-center justify-end">
                            <div className="flex-1 flex flex-col items-end">
                                <span className="text-sm font-bold text-white text-right">{lang === 'ar' ? item.product.name_ar : item.product.name_en}</span>
                                <span className="text-[10px] text-white/40 mt-1">x {item.quantity}</span>
                            </div>
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-black border border-white/10">
                                <Image 
                                  src={typeof item.product.primary_image === 'string' ? item.product.primary_image : (item.product.primary_image?.image_path || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800')} 
                                  alt={item.product.name_ar} 
                                  fill 
                                  className="object-cover" 
                                />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="space-y-4 border-t border-white/10 pt-6">
                    <div className="flex justify-between text-sm text-white/40">
                        <span>{subtotal.toLocaleString()} {lang === 'ar' ? 'ر.ي' : 'YER'}</span>
                        <span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
                    </div>
                    <div className="flex justify-between text-xl font-black pt-4 border-t border-white/10 text-secondary">
                        <span>{total.toLocaleString()} {lang === 'ar' ? 'ر.ي' : 'YER'}</span>
                        <span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
                    </div>
                </div>

                <button 
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="w-full bg-secondary text-black font-black uppercase tracking-widest py-5 rounded-2xl mt-8 transition-all shadow-xl hover:scale-105 disabled:opacity-50"
                >
                    {loading ? (lang === 'ar' ? 'جاري تنفيذ الطلب...' : 'Processing...') : (lang === 'ar' ? 'تأكيد الطلب' : 'Confirm Order')}
                </button>
            </section>
          </div>

          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-8 order-1 lg:order-2">
            <section className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 space-y-8">
                <div className="flex items-center gap-3 justify-end">
                    <h2 className="text-xl font-black">{lang === 'ar' ? 'عنوان الشحن' : 'Shipping Address'}</h2>
                    <MapPin size={24} className="text-secondary" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 font-bold">{lang === 'ar' ? 'الاسم بالكامل' : 'Full Name'}</label>
                      <input name="recipient_name" value={formData.recipient_name} onChange={handleInputChange} type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-secondary outline-none text-right" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 font-bold">{lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}</label>
                      <input name="recipient_phone" value={formData.recipient_phone} onChange={handleInputChange} type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-secondary outline-none text-right" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 font-bold">{lang === 'ar' ? 'المحافظة' : 'Governorate'}</label>
                      <select name="governorate" value={formData.governorate} onChange={handleInputChange} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-secondary outline-none appearance-none text-right">
                          <option value="Aden">عدن</option>
                          <option value="Sana'a">صنعاء</option>
                          <option value="Taiz">تعز</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/40 font-bold">{lang === 'ar' ? 'المديرية / المنطقة' : 'District / Area'}</label>
                      <input name="district" value={formData.district} onChange={handleInputChange} type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-secondary outline-none text-right" />
                    </div>
                </div>
            </section>

            <section className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 space-y-8">
                <div className="flex items-center gap-3 justify-end">
                    <h2 className="text-xl font-black">{lang === 'ar' ? 'طريقة الدفع' : 'Payment Method'}</h2>
                    <CreditCard size={24} className="text-secondary" />
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {paymentMethods.map((method) => (
                        <div 
                            key={method.id}
                            onClick={() => setPaymentMethod(method.id)}
                            className={cn(
                                "flex items-center justify-between p-6 rounded-3xl border cursor-pointer transition-all duration-500",
                                paymentMethod === method.id ? "bg-secondary/10 border-secondary" : "bg-white/5 border-white/5"
                            )}
                        >
                            <div className={cn(
                                "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                                paymentMethod === method.id ? "border-secondary" : "border-white/10"
                            )}>
                                {paymentMethod === method.id && <div className="w-3 h-3 rounded-full bg-secondary" />}
                            </div>
                            <div className="flex items-center gap-6 text-right">
                                <div>
                                    <h3 className="font-bold">{lang === 'ar' ? method.name_ar : method.name_en}</h3>
                                    <p className="text-xs text-white/40">{lang === 'ar' ? method.description_ar : method.description_en}</p>
                                </div>
                                <div className={cn(
                                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                                    paymentMethod === method.id ? "bg-secondary text-black" : "bg-white/5 text-white/40"
                                )}>
                                    <method.icon size={24} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
          </div>

        </div>
      </main>
    </div>
  );
}
