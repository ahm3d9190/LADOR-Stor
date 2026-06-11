"use client";
import React, { useState, useEffect, use } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useCart, Product } from '@/store/useCart';
import { Filter, SlidersHorizontal, Check, ShoppingBag, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

interface CollectionClientProps {
  slug: string;
}

export default function CollectionClient({ slug }: CollectionClientProps) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('ar');
  const router = useRouter();
  const addItem = useCart((state: any) => state.addItem);
  const [addedItem, setAddedItem] = useState<number | null>(null);
  const [currency, setCurrency] = useState('YER');

  useEffect(() => {
    setLang(localStorage.getItem('lador_lang') || 'ar');
    setCurrency(localStorage.getItem('lador_currency') || 'YER');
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

  const categoryNames: { [key: string]: { ar: string; en: string } } = {
    'mens-watches': { ar: 'ساعات رجالية فاخرة', en: "Men's Luxury Watches" },
    'womens-watches': { ar: 'ساعات نسائية أنيقة', en: "Women's Elegant Watches" },
    'womens-accessories': { ar: 'إكسسوارات نسائية راقية', en: "Women's Fine Accessories" },
    'luxury-collection': { ar: 'تشكيلة لادور الخاصة', en: "LADOR Signature Collection" },
  };

  const currentCategoryName = categoryNames[slug] ? (lang === 'ar' ? categoryNames[slug].ar : categoryNames[slug].en) : (lang === 'ar' ? 'تشكيلة لادور' : 'Lador Collection');

  const handleAddToCart = (product: any) => {
    const token = localStorage.getItem('lador_token');
    if (!token) {
      router.push('/login?redirect=' + window.location.pathname);
      return;
    }
    addItem(product, 1);
    setAddedItem(product.id);
    setTimeout(() => setAddedItem(null), 2000);
  };

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products?category=${slug}`);
        const data = await res.json();
        if (data.status === 'success') {
          setProducts(data.products);
        } else {
          throw new Error();
        }
      } catch (err) {
        setProducts([
          {
            id: 1, name_ar: 'ساعة لادور كلاسيك - ذهب ملكي', name_en: 'Lador Classic - Royal Gold', slug: 'lador-gold', price: 350000,
            primary_image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800'
          },
          {
            id: 2, name_ar: 'ساعة إميرالد رويال', name_en: 'Emerald Royal', slug: 'emerald-royal', price: 550000,
            primary_image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800'
          }
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [slug]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-arabic">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 lg:px-12 pt-40 pb-24 flex-1 w-full relative z-10">
        <header className="mb-16 text-right">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-black gold-gradient-text mb-6"
          >
            {currentCategoryName}
          </motion.h1>
          <div className="w-24 h-1 bg-secondary rounded-full ml-auto" />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          <aside className="lg:col-span-1 bg-white/[0.03] border border-white/5 rounded-[2rem] p-8 h-fit sticky top-32 text-right">
             <div className="flex justify-between items-center pb-6 border-b border-white/5 mb-6">
               <SlidersHorizontal size={14} className="text-white/40" />
               <span className="font-bold flex items-center gap-3 text-sm tracking-widest uppercase">
                {lang === 'ar' ? 'تصفية' : 'Filter'}
                <Filter size={18} className="text-secondary" />
              </span>
            </div>
            <button className="w-full py-4 rounded-full border border-white/10 text-xs font-bold hover:border-secondary transition-all">
               {lang === 'ar' ? 'إعادة تعيين' : 'Reset'}
            </button>
          </aside>

          <section className="lg:col-span-3 flex flex-col gap-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {loading ? (
                Array.from({ length: 6 }).map((_, idx) => <div key={idx} className="rounded-[2.5rem] bg-white/5 h-[500px] animate-pulse" />)
              ) : (
                products.map((product) => (
                  <motion.div 
                    key={product.id}
                    className="group relative flex flex-col h-[520px] bg-white/[0.02] border border-white/5 rounded-[2.5rem] overflow-hidden hover:gold-border-glow transition-all duration-700"
                  >
                    <div className="aspect-square relative overflow-hidden bg-black">
                      <Image 
                        src={typeof product.primary_image === 'string' ? product.primary_image : (product.primary_image?.image_path || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800')} 
                        alt={product.name_ar} 
                        fill 
                        className="object-cover group-hover:scale-110 transition-transform duration-1000" 
                      />
                    </div>
                    <div className="p-8 flex-1 flex flex-col gap-3 text-right">
                      <h3 className="text-lg font-black text-white group-hover:text-secondary transition-colors">
                        {lang === 'ar' ? product.name_ar : product.name_en}
                      </h3>
                      <div className="flex justify-between items-center mt-auto">
                        <span className="text-secondary text-xl font-black">
                          {convertPrice(product.price).toLocaleString(undefined, { minimumFractionDigits: currency === 'YER' ? 0 : 2 })} {getCurrencyLabel()}
                        </span>
                        <button 
                          onClick={() => handleAddToCart(product)}
                          className="p-4 rounded-full bg-secondary text-black hover:bg-white transition-all shadow-lg"
                        >
                          {addedItem === product.id ? <Check size={18} /> : <ShoppingBag size={18} />}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
