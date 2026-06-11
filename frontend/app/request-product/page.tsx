"use client";

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Camera, Send, CheckCircle, ShoppingBag, Search, User as UserIcon, Menu as MenuIcon, X, Globe, Settings as AdminIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RequestProductPage() {
  const [lang, setLang] = useState('ar');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setLang(localStorage.getItem('lador_lang') || 'ar');
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate upload and request
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-secondary flex flex-col font-arabic">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 pt-40 pb-24 flex-1 w-full text-right">
        {!success ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl font-black gold-gradient-text mb-4">
              {lang === 'ar' ? 'اطلب ساعتك المفضلة' : 'Request Your Favorite Watch'}
            </h1>
            <p className="text-white/40 mb-12">
              {lang === 'ar' 
                ? 'إذا لم تجد طلبك في مجموعتنا، يمكنك رفع صورة المنتج الذي ترغب به وسنقوم بتوفيره لك بأعلى جودة.' 
                : 'If you cannot find what you are looking for, upload an image and we will source it for you.'}
            </p>

            <form onSubmit={handleSubmit} className="bg-white/[0.02] border border-white/5 rounded-[3rem] p-8 md:p-12 flex flex-col gap-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-3">
                  <label className="text-xs font-bold text-white/50">{lang === 'ar' ? 'اسم المنتج أو الماركة' : 'Product Name'}</label>
                  <input type="text" required className="bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-secondary outline-none" />
                </div>
                <div className="flex flex-col gap-3">
                  <label className="text-xs font-bold text-white/50">{lang === 'ar' ? 'رقم الهاتف (واتساب)' : 'WhatsApp Number'}</label>
                  <input type="text" required className="bg-white/5 border border-white/10 rounded-2xl p-4 focus:border-secondary outline-none" />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <label className="text-xs font-bold text-white/50">{lang === 'ar' ? 'وصف إضافي' : 'Additional Description'}</label>
                <textarea className="bg-white/5 border border-white/10 rounded-2xl p-4 h-32 focus:border-secondary outline-none" />
              </div>

              <div className="flex flex-col gap-4">
                 <label className="text-xs font-bold text-white/50">{lang === 'ar' ? 'ارفع صورة المنتج' : 'Upload Product Image'}</label>
                 <div className="relative h-64 rounded-3xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center bg-white/[0.01] hover:bg-white/[0.03] transition-all cursor-pointer overflow-hidden">
                    {preview ? (
                      <img src={preview} alt="Preview" className="absolute inset-0 w-full h-full object-contain p-4" />
                    ) : (
                      <div className="flex flex-col items-center gap-3 text-white/20">
                         <Camera size={48} strokeWidth={1} />
                         <span className="text-sm">{lang === 'ar' ? 'اضغط هنا لاختيار صورة' : 'Click to select image'}</span>
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                 </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-5 rounded-full bg-secondary text-black font-black text-sm hover:scale-105 transition-all shadow-xl shadow-secondary/10 flex items-center justify-center gap-3"
              >
                {loading ? (lang === 'ar' ? 'جاري الإرسال...' : 'Sending...') : (
                  <>
                    <span>{lang === 'ar' ? 'إرسال الطلب الخاص' : 'Send Special Request'}</span>
                    <Send size={18} />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-24 gap-6">
             <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                <CheckCircle size={54} />
             </div>
             <h2 className="text-3xl font-black">{lang === 'ar' ? 'تم استلام طلبك بنجاح' : 'Request Received Successfully'}</h2>
             <p className="text-white/40 max-w-md">
                {lang === 'ar' ? 'فريق لادور سيقوم بمراجعة طلبك والتواصل معك عبر الواتساب في أقرب وقت ممكن.' : 'Our team will review your request and contact you via WhatsApp shortly.'}
             </p>
             <button onClick={() => setSuccess(false)} className="text-secondary font-bold hover:underline">
                {lang === 'ar' ? 'إرسال طلب آخر' : 'Send another request'}
             </button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
