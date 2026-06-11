"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/store/useCart';
import { Trash2, ShoppingBag, ArrowLeft, ArrowRight, Tag, Percent } from 'lucide-react';

export default function CartPage() {
  const { items, updateQuantity, removeItem, coupon, applyCoupon, getTotals } = useCart();
  const [couponCode, setCouponCode] = useState(coupon ? coupon.code : '');
  const [couponMsg, setCouponMsg] = useState('');
  const [lang, setLang] = useState('ar');
  const router = useRouter();

  useEffect(() => {
    setLang(localStorage.getItem('lador_lang') || 'ar');
    const token = localStorage.getItem('lador_token');
    if (!token) {
      router.push('/login?redirect=/cart');
    }
  }, []);

  const { subtotal, discount, shipping, total } = getTotals();

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-arabic">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 lg:px-12 pt-40 pb-24 flex-1 w-full relative z-10">
        <header className="mb-12 text-right">
          <h1 className="text-4xl font-black gold-gradient-text mb-4">
             {lang === 'ar' ? 'سلة المشتريات الفاخرة' : 'Your Luxury Cart'}
          </h1>
          <div className="w-16 h-1 bg-secondary rounded-full ml-auto" />
        </header>

        {items.length === 0 ? (
          <div className="text-center py-24 bg-white/[0.02] border border-white/5 rounded-3xl flex flex-col items-center gap-6">
            <ShoppingBag size={48} className="text-secondary/50" />
            <h2 className="text-xl font-bold">{lang === 'ar' ? 'سلة التسوق فارغة' : 'Your cart is empty'}</h2>
            <Link href="/" className="bg-secondary text-black font-black px-10 py-4 rounded-full text-xs hover:scale-105 transition-all">
               {lang === 'ar' ? 'العودة للمتجر' : 'Return to Store'}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 flex flex-col gap-6">
              {items.map((item) => (
                <div key={item.product.id} className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 flex flex-col sm:flex-row gap-6 items-center justify-between">
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-black border border-white/5 p-2">
                       <Image src={typeof item.product.primary_image === 'string' ? item.product.primary_image : (item.product.primary_image?.image_path || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800')} alt={item.product.name_ar} fill className="object-cover" />
                    </div>
                    <div className="text-right flex flex-col gap-1">
                      <span className="text-[10px] text-secondary font-black uppercase tracking-widest">{item.product.brand?.name}</span>
                      <h3 className="text-sm font-bold">{lang === 'ar' ? item.product.name_ar : item.product.name_en}</h3>
                      <span className="text-secondary font-bold">{item.product.price.toLocaleString()} {lang === 'ar' ? 'ر.ي' : 'YER'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <div className="flex items-center gap-4 bg-white/5 rounded-full px-4 py-2">
                       <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="text-secondary font-bold">-</button>
                       <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
                       <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="text-secondary font-bold">+</button>
                    </div>
                    <button onClick={() => removeItem(item.product.id)} className="text-white/20 hover:text-red-500 transition-colors">
                       <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8 flex flex-col gap-6 sticky top-40">
                <h3 className="font-bold text-lg border-b border-white/10 pb-4">{lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}</h3>
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between text-white/50">
                    <span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
                    <span className="text-white font-bold">{subtotal.toLocaleString()} {lang === 'ar' ? 'ر.ي' : 'YER'}</span>
                  </div>
                  <div className="flex justify-between text-secondary border-t border-white/5 pt-4 text-xl">
                    <span className="font-black">{lang === 'ar' ? 'المجموع الكلي' : 'Total'}</span>
                    <span className="font-black">{total.toLocaleString()} {lang === 'ar' ? 'ر.ي' : 'YER'}</span>
                  </div>
                </div>
                <Link href="/checkout" className="w-full py-5 rounded-full bg-secondary text-black font-black text-sm text-center hover:scale-105 transition-all shadow-xl">
                  {lang === 'ar' ? 'إتمام عملية الشراء' : 'Checkout Now'}
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
