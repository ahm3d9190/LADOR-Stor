"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Send, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [socials, setSocials] = useState<any[]>([]);

  useEffect(() => {
    // Fetch active social links from settings endpoint in production
    // For now, load default layout
    setSocials([
      { platform: 'WhatsApp', url: 'https://wa.me/967777777777', icon: 'whatsapp' },
      { platform: 'Instagram', url: 'https://instagram.com/lador.luxury', icon: 'instagram' },
      { platform: 'Telegram', url: 'https://t.me/lador_luxury', icon: 'telegram' },
      { platform: 'Facebook', url: 'https://facebook.com/lador.luxury', icon: 'facebook' },
    ]);
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    alert("شكراً لتسجيلك في النشرة الإخبارية لـ LADOR!");
    setEmail('');
  };

  return (
    <footer className="relative bg-background border-t border-white/5 pt-20 pb-10 overflow-hidden">
      {/* Background soft ambient green blur */}
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-0 left-0 w-[300px] h-[300px] rounded-full bg-secondary/3 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
        
        {/* Info Column */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full border border-secondary/20 flex items-center justify-center bg-primary/20 overflow-hidden">
              <Image 
                src="/logo.png" 
                alt="LADOR" 
                fill
                className="object-cover rounded-full filter drop-shadow-[0_2px_4px_rgba(212,175,55,0.3)]"
              />
            </div>
            <span className="gold-text-premium text-xl tracking-widest">LADOR</span>
          </div>
          <p className="text-white/60 text-sm leading-relaxed">
            الوجهة الأولى لأفخر الساعات العالمية والإكسسوارات النسائية الراقية. نوفر لك الجودة العالية، التصاميم النادرة، والخدمة الاستثنائية.
          </p>
          <div className="flex gap-4">
            {socials.map((soc, idx) => (
              <a 
                key={idx} 
                href={soc.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:bg-secondary hover:text-primary hover:border-secondary transition-all"
                title={soc.platform}
              >
                <span className="text-xs font-bold uppercase">{soc.platform.slice(0,2)}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Categories Column */}
        <div className="flex flex-col gap-5">
          <h4 className="text-secondary text-sm font-bold tracking-wider uppercase">التصنيفات الفاخرة</h4>
          <ul className="flex flex-col gap-3 text-sm text-white/70">
            <li>
              <Link href="/collections/mens-watches" className="hover:text-secondary transition-colors">
                ساعات رجالية
              </Link>
            </li>
            <li>
              <Link href="/collections/womens-watches" className="hover:text-secondary transition-colors">
                ساعات نسائية
              </Link>
            </li>
            <li>
              <Link href="/collections/womens-accessories" className="hover:text-secondary transition-colors">
                إكسسوارات نسائية
              </Link>
            </li>
            <li>
              <Link href="/collections/luxury-collection" className="hover:text-secondary transition-colors">
                تشكيلة لادور الخاصة
              </Link>
            </li>
          </ul>
        </div>

        {/* Customer Support Column */}
        <div className="flex flex-col gap-5">
          <h4 className="text-secondary text-sm font-bold tracking-wider uppercase">الدعم الفني والمعلومات</h4>
          <ul className="flex flex-col gap-3 text-sm text-white/70">
            <li className="flex items-center gap-3">
              <Phone size={16} className="text-secondary" />
              <span>+967 777 777 777</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={16} className="text-secondary" />
              <span>support@lador.store</span>
            </li>
            <li className="flex items-center gap-3">
              <MapPin size={16} className="text-secondary" />
              <span>اليمن، صنعاء / عدن</span>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-secondary transition-colors">
                تتبع حالة الطلبات
              </Link>
            </li>
          </ul>
        </div>

        {/* Newsletter Column */}
        <div className="flex flex-col gap-5">
          <h4 className="text-secondary text-sm font-bold tracking-wider uppercase">النشرة الإخبارية الفاخرة</h4>
          <p className="text-white/60 text-sm">
            اشترك معنا لتصلك عروض التخفيضات وإصدارات الساعات الفاخرة الجديدة فور وصولها.
          </p>
          <form onSubmit={handleSubscribe} className="relative mt-2">
            <input 
              type="email" 
              placeholder="بريدك الإلكتروني..." 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-3 px-5 pr-12 text-sm text-white focus:outline-none focus:border-secondary transition-colors"
            />
            <button 
              type="submit" 
              className="absolute right-1 top-1 bottom-1 w-10 h-10 rounded-full gold-gradient text-white flex items-center justify-center hover:scale-105 transition-transform"
              aria-label="Subscribe"
            >
              <Send size={14} />
            </button>
          </form>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/40">
        <p>© 2026 LADOR Luxury Store. جميع الحقوق محفوظة.</p>
        <div className="flex gap-6">
          <Link href="/privacy" className="hover:text-white transition-colors">سياسة الخصوصية</Link>
          <Link href="/terms" className="hover:text-white transition-colors">شروط الاستخدام</Link>
        </div>
      </div>
    </footer>
  );
}
