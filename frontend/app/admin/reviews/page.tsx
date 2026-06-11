"use client";

import React, { useState } from 'react';
import { 
  Star, 
  MessageSquare, 
  Trash2, 
  CheckCircle, 
  XCircle,
  MoreVertical,
  Clock,
  User
} from 'lucide-react';
import { motion } from 'framer-motion';

const mockReviews = [
  { id: 1, user: 'خالد اليافعي', product: 'Rolex Submariner', rating: 5, comment: 'الساعة مذهلة والجودة فوق التوقعات. التوصيل كان سريعاً جداً.', status: 'منشور', date: 'منذ يومين' },
  { id: 2, user: 'منى حسن', product: 'Diamond Ring', rating: 4, comment: 'جميل جداً ولكن المقاس كان يحتاج تعديل بسيط. الخدمة ممتازة.', status: 'قيد المراجعة', date: 'منذ 3 ساعات' },
  { id: 3, user: 'محمد الشرفي', product: 'Lador Gold Classic', rating: 5, comment: 'أفضل ساعة اشتريتها على الإطلاق. شكراً لادور.', status: 'منشور', date: 'منذ أسبوع' },
];

export default function ReviewsAdmin() {
  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">تقييمات العملاء</h1>
          <p className="text-white/40 text-sm mt-1">مراقبة وإدارة آراء العملاء حول المنتجات الفاخرة.</p>
        </div>
      </section>

      {/* Reviews List */}
      <section className="space-y-4">
         {mockReviews.map((review, i) => (
           <motion.div 
              key={review.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-[32px] bg-white/[0.02] border border-white/5 hover:border-secondary/20 transition-all group relative"
           >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                 <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 border border-white/5 flex items-center justify-center text-white/40">
                       <User size={20} />
                    </div>
                    <div className="flex flex-col">
                       <span className="font-bold text-white">{review.user}</span>
                       <span className="text-[10px] text-white/20 uppercase font-black tracking-widest">{review.product} • {review.date}</span>
                       <div className="flex items-center gap-1 mt-2 text-secondary">
                          {[...Array(5)].map((_, star) => (
                             <Star key={star} size={12} fill={star < review.rating ? "currentColor" : "none"} className={star < review.rating ? "text-secondary" : "text-white/10"} />
                          ))}
                       </div>
                    </div>
                 </div>

                 <div className="flex-1 max-w-xl">
                    <p className="text-sm text-white/60 leading-relaxed italic">"{review.comment}"</p>
                 </div>

                 <div className="flex flex-col items-end gap-3">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                      review.status === 'منشور' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                    )}>
                       {review.status}
                    </span>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                       <button title="موافقة" className="p-2 hover:bg-emerald-500/10 rounded-lg text-emerald-500/40 hover:text-emerald-500"><CheckCircle size={18} /></button>
                       <button title="رفض" className="p-2 hover:bg-red-500/10 rounded-lg text-red-500/40 hover:text-red-500"><XCircle size={18} /></button>
                       <button title="حذف" className="p-2 hover:bg-white/5 rounded-lg text-white/20 hover:text-white"><Trash2 size={18} /></button>
                    </div>
                 </div>
              </div>
           </motion.div>
         ))}
      </section>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
