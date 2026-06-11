'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ThreeHero from '@/components/ThreeHero';
import Footer from '@/components/Footer';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Eye, Gem, Camera, ChevronRight, ShieldCheck, Truck, Clock } from 'lucide-react';
import { useCart } from '@/store/useCart';
import { useToast } from '@/store/useToast';
import { supabase } from '@/lib/supabase';

interface Product {
  id: any;
  name_ar: string;
  name_en: string;
  slug: string;
  price: number;
  primary_image: any;
  brand?: { name: string };
  category?: { name_ar: string; name_en: string };
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const addItem = useCart((state) => state.addItem);
  const { addToast } = useToast();
  const [lang, setLang] = useState('ar');
  const router = useRouter();
  const [currency, setCurrency] = useState('YER');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    setLang(localStorage.getItem('lador_lang') || 'ar');
    setCurrency(localStorage.getItem('lador_currency') || 'YER');
    supabase.auth.getUser().then(({ data: { user } }) => {
      setCurrentUser(user);
      if (user) {
        supabase.from('profiles').select('full_name').eq('id', user.id).single().then(({ data }) => setUserProfile(data));
      }
    });
  }, []);

  const convertPrice = (price: number) => {
    if (currency === 'SAR') return (price / 400);
    if (currency === 'USD') return (price / 1500);
    return price;
  };

  const getCurrencyLabel = () => {
    if (currency === 'SAR') return lang === 'ar' ? 'ر.س' : 'SAR';
    if (currency === 'USD') return lang === 'ar' ? '$' : 'USD';
    return lang === 'ar' ? 'ر.ي' : 'YER';
  };

  const handleAddToCart = async (product: Product) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push('/login');
      return;
    }
    addItem(product, 1);
    const name = userProfile?.full_name || user.email?.split('@')[0] || '';
    addToast(lang === 'ar' ? `لبس العافية يا ${name} 💛` : `Best wishes ${name}! Added to cart.`);
  };

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        if (data.status === 'success') {
          setProducts(data.products.slice(0, 8));
        }
      } catch (err) {
        console.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white selection:bg-secondary selection:text-black font-arabic">
      <Navbar />

      {/* 1. HERO SECTION */}
      <header className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden bg-[radial-gradient(circle_at_50%_50%,_rgba(212,175,55,0.05)_0%,_transparent_70%)]">
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="relative h-[450px] md:h-[650px] order-1 lg:order-2 group">
            <div className="absolute inset-0 bg-secondary/10 blur-[120px] rounded-full scale-75 group-hover:scale-90 transition-transform duration-[3s]" />
            <ThreeHero />
          </div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="flex flex-col gap-6 order-2 lg:order-1 text-center lg:text-right"
          >
            <div className="flex items-center justify-center lg:justify-start gap-3">
              <span className="w-12 h-[1px] bg-secondary/40"></span>
              <span className="text-secondary font-black tracking-[0.4em] uppercase text-[10px] bg-secondary/10 px-3 py-1 rounded-full border border-secondary/20">
                {lang === 'ar' ? 'مجموعة حصرية ٢٠٢٦' : 'Exclusive Collection 2026'}
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-center lg:justify-start mb-6">
                <div className="relative w-24 h-24 rounded-full border-2 border-secondary/30 p-1 bg-primary/10 overflow-hidden shadow-[0_0_50px_rgba(212,175,55,0.2)]">
                  <Image
                    src="/logo.png"
                    alt="LADOR Logo"
                    fill
                    className="object-cover rounded-full"
                  />
                </div>
              </div>

              <h1 className="text-5xl md:text-8xl font-black tracking-tighter leading-none mb-4">
                <span className="block mb-2 tracking-[0.2em] gold-text-premium drop-shadow-[0_0_30px_rgba(212,175,55,0.2)]">LADOR</span>
                <span className="block gold-gradient-text animate-shimmer scale-105 origin-right">
                  {lang === 'ar' ? 'الفخامة الخالدة' : 'Timeless Luxury'}
                </span>
              </h1>
            </div>
            <p className="text-white/40 text-lg md:text-xl max-w-xl leading-relaxed font-medium lg:mr-0 mx-auto">
              {lang === 'ar'
                ? 'اكتشف ذروة الأناقة مع مجموعتنا المختارة بعناية من الساعات والمجوهرات المصممة خصيصاً لمن يقدرون التميز.'
                : 'Experience the pinnacle of luxury with our curated collection of masterfully crafted timepieces and accessories.'}
            </p>
            <div className="flex flex-wrap gap-5 justify-center lg:justify-start mt-6">
              <Link href="/collections" className="bg-secondary text-black font-black uppercase tracking-widest px-12 py-5 rounded-full hover:bg-amber-400 hover:scale-105 transition-all duration-300 shadow-[0_10px_40px_rgba(212,175,55,0.3)]">
                {lang === 'ar' ? 'استكشف المجموعة' : 'Explore The Collection'}
              </Link>
            </div>
          </motion.div>
        </div>
      </header>

      {/* 2. CATEGORIES SHOWCASE */}
      <section className="py-24 bg-black">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title_ar: 'ساعات رجالية', title_en: "Men's Selection", img: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800', link: '/collections/mens-watches' },
              { title_ar: 'ساعات نسائية', title_en: "Women's Grace", img: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800', link: '/collections/womens-watches' },
              { title_ar: 'إكسسوارات', title_en: "Accessories", img: 'https://images.unsplash.com/photo-1515562141207-7a88bb7ce338?w=800', link: '/collections/luxury-collection' },
            ].map((cat, i) => (
              <Link href={cat.link} key={i} className="group relative h-[400px] rounded-[2.5rem] overflow-hidden border border-white/5">
                <Image src={cat.img} alt={cat.title_en} fill className="object-cover group-hover:scale-110 transition-transform duration-1000 opacity-60" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                <div className="absolute bottom-8 left-8 right-8 text-right">
                  <h3 className="text-2xl font-black mb-2">{lang === 'ar' ? cat.title_ar : cat.title_en}</h3>
                  <span className="text-secondary font-bold flex items-center justify-end gap-2 text-sm">
                    {lang === 'ar' ? 'تصفح الآن' : 'Browse Now'} <ChevronRight size={16} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. LATEST RELEASES */}
      <section className="py-24 bg-black relative">
        <div className="container mx-auto px-6">
          <div className={`flex flex-col md:flex-row justify-between items-end mb-16 gap-6 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
            <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
              <h2 className="text-4xl font-black mb-4">{lang === 'ar' ? 'الإصدارات الأحدث' : 'Latest Releases'}</h2>
              <p className="text-white/30 max-w-md">
                {lang === 'ar' ? 'انتقاء فاخر من أحدث ما وصل إلى صالات عرض لادور.' : 'A premium selection of the latest arrivals at LADOR showrooms.'}
              </p>
            </div>
            <Link href="/collections" className="text-secondary flex items-center gap-2 group font-bold">
              {lang === 'ar' ? 'مشاهدة الكل' : 'View All'} <ChevronRight className={`group-hover:${lang === 'ar' ? '-translate-x-2' : 'translate-x-2'} transition-transform`} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-[450px] rounded-[32px] bg-white/[0.03] animate-pulse" />)
            ) : (
              products.map((product) => (
                <div key={product.id} className="group flex flex-col gap-6 p-6 rounded-[40px] bg-white/[0.02] border border-white/5 hover:border-secondary/30 transition-all duration-700 relative overflow-hidden">
                  <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-black cursor-pointer">
                    <Image
                      src={typeof product.primary_image === 'string' ? product.primary_image : (product.primary_image?.image_path || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800')}
                      alt={product.name_en}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-1000 group-hover:brightness-50"
                    />
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-all duration-500 z-10">
                      <div className="bg-black/70 backdrop-blur-md rounded-2xl p-4 mb-3 text-right translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                        <p className="text-[10px] text-secondary font-black uppercase tracking-widest mb-2">{lang === 'ar' ? 'المواصفات' : 'Specs'}</p>
                        <p className="text-white/70 text-xs leading-relaxed line-clamp-3">
                          {lang === 'ar'
                            ? ((product as any).specifications_ar || (product as any).description_ar || 'ساعة فاخرة من تشكيلة لادور الحصرية.')
                            : ((product as any).specifications_en || (product as any).description_en || 'Exclusive luxury watch from LADOR collection.')}
                        </p>
                      </div>
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="w-full py-3.5 bg-secondary text-black font-black uppercase tracking-widest rounded-2xl hover:bg-amber-400 transition-colors shadow-2xl flex items-center justify-center gap-2 text-sm"
                      >
                        <ShoppingBag size={16} />
                        {lang === 'ar' ? 'أضف للسلة' : 'Add to Cart'}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 text-right">
                    <span className="text-[10px] text-secondary tracking-widest uppercase font-black">{product.brand?.name || 'LADOR'}</span>
                    <h3 className="text-xl font-bold">{lang === 'ar' ? product.name_ar : product.name_en}</h3>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-2xl font-black text-white">
                        {convertPrice(product.price).toLocaleString(undefined, { minimumFractionDigits: currency === 'YER' ? 0 : 2 })}
                        <span className="text-xs text-secondary underline decoration-dotted mr-2">{getCurrencyLabel()}</span>
                      </span>
                      <Link href={`/product/${product.slug}`} className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors">
                        <Eye size={18} className="text-white/40" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 4. PROMO BANNER */}
      <section className="py-24 bg-black">
        <div className="container mx-auto px-6">
          <div className="relative h-[500px] rounded-[3rem] overflow-hidden">
            <Image src="https://images.unsplash.com/photo-1509112756314-34a0badb29d4?w=1600" alt="Promo" fill className="object-cover opacity-50" />
            <div className="absolute inset-0 bg-gradient-to-r from-black to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-center px-12 md:px-24 text-right">
              <h2 className="text-4xl md:text-6xl font-black gold-gradient-text mb-6">
                {lang === 'ar' ? 'عروض الشتاء الحصرية' : 'Exclusive Winter Offers'}
              </h2>
              <p className="text-white/60 text-xl max-w-lg mb-8 leading-relaxed ml-auto">
                {lang === 'ar' ? 'تمتع بخصومات تصل إلى 20% على تشكيلة مختارة من الساعات السويسرية الفاخرة لفترة محدودة.' : 'Enjoy discounts up to 20% on selected Swiss luxury watches for a limited time.'}
              </p>
              <Link href="/collections" className="bg-white text-black font-bold py-4 px-12 rounded-full w-fit ml-auto hover:bg-secondary hover:text-white transition-all">
                {lang === 'ar' ? 'اكتشف العروض' : 'Discover Offers'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4.5 ROLEX MASTERPIECE SECTION (INTEGRATED DESIGN) */}
      <section className="relative py-32 bg-black overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">

          <div className="relative w-full max-w-6xl mx-auto h-[700px] rounded-[5rem] overflow-hidden border border-white/5 shadow-[0_0_120px_rgba(0,0,0,0.8)] group">
            {/* Background Image */}
            <Image
              src="https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=1600"
              alt="Rolex Masterpiece"
              fill
              className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-[10s] ease-out"
            />

            {/* Dark Overlay for focus */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />

            {/* Integrated Elements Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">

              {/* Floating Animated Gem - Positioned over the watch center */}
              <motion.div
                animate={{ y: [0, -30, 0], scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="mb-8 text-secondary drop-shadow-[0_0_50px_rgba(212,175,55,0.8)]"
              >
                <Gem size={100} strokeWidth={0.5} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 1 }}
                className="max-w-3xl"
              >
                <h2 className="text-4xl md:text-7xl font-black mb-8 gold-gradient-text tracking-tighter drop-shadow-2xl">
                  {lang === 'ar' ? 'ساعة رولكس: حيث يلتقي الوقت بالأبديـة' : 'Rolex: Where Time Meets Eternity'}
                </h2>

                <div className="flex items-center gap-4 justify-center">
                  <span className="h-[2px] w-12 bg-secondary/30"></span>
                  <p className="text-white/60 text-lg md:text-2xl font-medium tracking-wide uppercase">
                    The Ultimate Luxury Standard
                  </p>
                  <span className="h-[2px] w-12 bg-secondary/30"></span>
                </div>
              </motion.div>

            </div>

          </div>
        </div>
        {/* Background soft lighting */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-secondary/5 blur-[200px] rounded-full pointer-events-none" />
      </section>

      {/* 5. LUXURY STANDARDS */}
      <section className="py-24 bg-white/[0.02]">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { icon: ShieldCheck, title: 'ضمان 5 سنوات', desc: ' نضمن لك الجودة والمتانة مع خدمة صيانة عالمية وبسعر رمزي.' },
            { icon: Truck, title: 'شحن في نفس اليوم', desc: 'توصيل سريع وآمن لجميع محافظات اليمن .' },
            { icon: Clock, title: 'دعم على مدار الساعة', desc: 'فريق لادور مستعد لخدمتكم والإجابة على أي استفسارات.' },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary mb-4">
                <item.icon size={32} />
              </div>
              <h3 className="text-xl font-black">{lang === 'ar' ? item.title : 'Premium Standard'}</h3>
              <p className="text-white/40 text-sm">{lang === 'ar' ? item.desc : 'International quality and service.'}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />

    </div>
  );
}
