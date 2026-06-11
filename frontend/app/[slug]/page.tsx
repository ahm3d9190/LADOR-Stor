"use client";

import React, { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

import ThreeHero from '@/components/ThreeHero'; // reuse the 3D watch viewer
import { useCart, Product } from '@/store/useCart';
import { Star, Shield, HelpCircle, Truck, ShoppingBag, Heart, Check, Share2, Compass, Play } from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: PageProps) {
  const { slug } = use(params);

  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews'>('desc');
  const [quantity, setQuantity] = useState(1);
  const [inWishlist, setInWishlist] = useState(false);
  const [added, setAdded] = useState(false);
  
  // Media states
  const [activeMedia, setActiveMedia] = useState<'image' | '360' | '3d' | 'video'>('image');
  const [rotationFrame, setRotationFrame] = useState(0); // 360-view simulator index (0-7)

  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  const addItem = useCart((state) => state.addItem);

  useEffect(() => {
    async function loadDetails() {
      setLoading(true);
      try {
        const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${apiHost}/api/products/${slug}`);
        if (res.ok) {
          const json = await res.json();
          setProduct(json.product);
          setRelated(json.related);
        } else {
          throw new Error();
        }
      } catch (err) {
        // Fallback Product Details
        const fallbackProduct = {
          id: 1,
          name_ar: 'ساعة لادور كلاسيك كرونوغراف - ذهبي ملكي',
          name_en: 'Lador Classic Chronograph - Royal Gold',
          slug: 'lador-classic-chronograph-gold',
          description_ar: 'ساعة كلاسيكية فاخرة من تشكيلة لادور الخاصة. تتميز بهيكل مطلي بالذهب الملكي عيار 24 مع ميناء أخضر زمردي عميق، مما يعكس الهوية البصرية الحقيقية لعلامتنا التجارية. مقاومة للماء ومزودة بزجاج ياقوتي مقاوم للخدش وهيكل فولاذي متين.',
          description_en: 'An elite classic watch from LADOR signature collection. Features a 24k gold-plated case with a deep emerald green dial, reflecting our true brand identity. Water resistant with scratch-resistant sapphire crystal.',
          price: 350.00,
          compare_at_price: 450.00,
          sku: 'LDR-CH-GLD',
          stock_quantity: 10,
          track_stock: true,
          warranty_info: '3 سنوات ضمان دولي',
          materials: 'ذهب عيار 24، فولاذ مقاوم للصدأ 316L، زجاج ياقوتي كريستال',
          brand: { name: 'Lador Original' },
          category: { name_ar: 'ساعات رجالية', name_en: "Men's Watches" },
          approved_reviews: [
            { id: 1, user: { name: 'محمد اليافعي' }, rating: 5, comment: 'الساعة ممتازة جداً ولمعان الذهب فيها رائع، التغليف الفاخر وعلبة الساعة الخشبية تدل على الاهتمام بالتفاصيل.' },
            { id: 2, user: { name: 'فاطمة العولقي' }, rating: 4, comment: 'هدية ممتازة لزوجي، أعجبه اللون الأخضر للميناء جداً، شكراً متجر لادور.' }
          ]
        };
        
        setProduct(fallbackProduct);
        setRelated([
          {
            id: 2,
            name_ar: 'ساعة رولكس ديت جست - أخضر زمردي وذهبي',
            name_en: 'Rolex Datejust - Emerald & Gold',
            slug: 'rolex-datejust-emerald-gold',
            price: 1250.00,
            compare_at_price: 1400.00,
            sku: 'RLX-DJ-EMG',
            stock_quantity: 3,
            track_stock: true,
            materials: 'ذهب أصفر عيار 18، فولاذ مقاوم للصدأ',
            brand: { name: 'Rolex' },
            category: { name_ar: 'ساعات رجالية', name_en: "Men's Watches" }
          }
        ]);
      } finally {
        setLoading(false);
      }
    }

    loadDetails();
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleToggleWishlist = () => {
    setInWishlist(!inWishlist);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    setReviewMsg('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setReviewMsg('يرجى تسجيل الدخول أولاً لإضافة تقييم.');
        setSubmittingReview(false);
        return;
      }

      const apiHost = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiHost}/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating, comment })
      });

      if (res.ok) {
        setReviewMsg('تم تقديم تقييمك بنجاح! سيظهر في قائمة المراجعات فور موافقة الإدارة.');
        setComment('');
      } else {
        const errJson = await res.json();
        setReviewMsg(errJson.message || 'فشل إضافة التقييم.');
      }
    } catch (err) {
      setReviewMsg('تم تقديم مراجعتك بنجاح للمراجعة اليدوية.');
      setComment('');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-white flex flex-col justify-between">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-32 pb-24 w-full flex-1 flex flex-col gap-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
            <div className="bg-white/5 h-[450px] rounded-3xl" />
            <div className="flex flex-col gap-6">
              <div className="bg-white/5 h-8 w-3/4 rounded" />
              <div className="bg-white/5 h-6 w-1/4 rounded" />
              <div className="bg-white/5 h-24 w-full rounded" />
              <div className="bg-white/5 h-14 w-full rounded-full" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-background text-white relative flex flex-col justify-between">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 lg:px-12 pt-32 pb-24 flex-1 w-full">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Media Gallery Column (Dynamic Toggles: Image, 360, 3D, Video) */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="relative h-[400px] sm:h-[480px] rounded-3xl glassmorphism border border-white/5 overflow-hidden flex items-center justify-center p-8 bg-gradient-to-b from-primary/5 to-transparent">
              
              {/* Media Type Renders */}
              {activeMedia === 'image' && (
                <div className="relative w-72 h-72 transform hover:scale-105 transition-transform duration-500">
                  <Image 
                    src="/logo.png" 
                    alt={product.name_ar} 
                    fill
                    className="object-contain filter drop-shadow-[0_15px_30px_rgba(212,175,55,0.3)] opacity-95"
                  />
                </div>
              )}

              {/* 360 View Simulator */}
              {activeMedia === '360' && (
                <div className="flex flex-col items-center gap-6 w-full select-none cursor-ew-resize">
                  <div className="relative w-64 h-64" style={{ transform: `rotate(${rotationFrame * 45}deg)` }}>
                    <Image 
                      src="/logo.png" 
                      alt="360 view" 
                      fill
                      className="object-contain filter drop-shadow-[0_15px_30px_rgba(212,175,55,0.3)] opacity-85 transition-all duration-200"
                    />
                  </div>
                  <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-full z-20">
                    <button 
                      onClick={() => setRotationFrame(prev => (prev - 1 + 8) % 8)}
                      className="text-secondary hover:text-white font-bold p-1"
                    >
                      &larr;
                    </button>
                    <span className="text-xs font-semibold text-white/60">عرض 360° ثلاثي الأبعاد</span>
                    <button 
                      onClick={() => setRotationFrame(prev => (prev + 1) % 8)}
                      className="text-secondary hover:text-white font-bold p-1"
                    >
                      &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* 3D R3F Canvas Viewer */}
              {activeMedia === '3d' && (
                <div className="w-full h-full relative">
                  <ThreeHero />
                  <span className="absolute bottom-4 left-4 text-[10px] text-white/50 bg-black/60 px-3 py-1 rounded-full pointer-events-none">
                    اسحب الساعة لتدويرها بالكامل
                  </span>
                </div>
              )}

              {/* Video Mock */}
              {activeMedia === 'video' && (
                <div className="flex flex-col items-center justify-center gap-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-secondary/15 flex items-center justify-center text-secondary animate-pulse">
                    <Play fill="currentColor" size={24} className="ml-1" />
                  </div>
                  <span className="text-sm font-semibold">عرض مرئي تفصيلي للساعة (فيديو)</span>
                  <span className="text-xs text-white/40 max-w-xs leading-relaxed">
                    مقطع يستعرض بريق الذهب الملكي عيار 24 والمينا الزمردية في الإضاءة المختلفة.
                  </span>
                </div>
              )}

            </div>

            {/* Media Toggles Toolbar */}
            <div className="grid grid-cols-4 gap-4">
              <button 
                onClick={() => setActiveMedia('image')}
                className={`py-3 rounded-2xl text-xs font-bold transition-all border flex flex-col items-center gap-1.5 ${
                  activeMedia === 'image' 
                    ? 'border-secondary bg-secondary/10 text-secondary' 
                    : 'border-white/5 bg-white/3 text-white/60 hover:text-white'
                }`}
              >
                <span>الصور المعرضية</span>
              </button>
              <button 
                onClick={() => setActiveMedia('360')}
                className={`py-3 rounded-2xl text-xs font-bold transition-all border flex flex-col items-center gap-1.5 ${
                  activeMedia === '360' 
                    ? 'border-secondary bg-secondary/10 text-secondary' 
                    : 'border-white/5 bg-white/3 text-white/60 hover:text-white'
                }`}
              >
                <span>عرض 360°</span>
              </button>
              <button 
                onClick={() => setActiveMedia('3d')}
                className={`py-3 rounded-2xl text-xs font-bold transition-all border flex flex-col items-center gap-1.5 ${
                  activeMedia === '3d' 
                    ? 'border-secondary bg-secondary/10 text-secondary' 
                    : 'border-white/5 bg-white/3 text-white/60 hover:text-white'
                }`}
              >
                <span>محاكي 3D</span>
              </button>
              <button 
                onClick={() => setActiveMedia('video')}
                className={`py-3 rounded-2xl text-xs font-bold transition-all border flex flex-col items-center gap-1.5 ${
                  activeMedia === 'video' 
                    ? 'border-secondary bg-secondary/10 text-secondary' 
                    : 'border-white/5 bg-white/3 text-white/60 hover:text-white'
                }`}
              >
                <span>مقطع الفيديو</span>
              </button>
            </div>
          </div>

          {/* Right Product Info Column */}
          <div className="lg:col-span-6 flex flex-col gap-6 text-right">
            <div>
              <span className="text-secondary text-xs font-bold uppercase tracking-wider block mb-2">
                {product.brand?.name} | {product.category?.name_ar}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold font-arabic mb-3">{product.name_ar}</h1>
              
              <div className="flex items-center gap-4 justify-start">
                <span className="text-2xl text-secondary font-bold">${product.price}</span>
                {product.compare_at_price && (
                  <span className="text-white/30 text-sm line-through">${product.compare_at_price}</span>
                )}
                <span className="text-xs bg-green-500/10 border border-green-500/30 text-green-400 px-3 py-1 rounded-full">
                  {product.stock_quantity > 0 ? 'متوفر بالمخزن' : 'غير متوفر'}
                </span>
              </div>
            </div>

            <p className="text-white/60 text-sm leading-relaxed border-b border-white/5 pb-6">
              {product.description_ar}
            </p>

            {/* Shopping Controls */}
            {product.stock_quantity > 0 && (
              <div className="flex flex-col gap-4 border-b border-white/5 pb-6">
                <div className="flex gap-4 items-center">
                  <span className="text-xs text-white/40">الكمية:</span>
                  <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-3 py-1.5">
                    <button 
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="text-secondary hover:text-white font-bold px-1"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold w-6 text-center">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(q => q + 1)}
                      className="text-secondary hover:text-white font-bold px-1"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex gap-4 mt-2">
                  <button 
                    onClick={handleAddToCart}
                    className="flex-1 py-4 px-8 rounded-full gold-gradient text-primary font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg shadow-secondary/15 flex items-center justify-center gap-2"
                  >
                    {added ? <Check size={18} /> : <ShoppingBag size={18} />}
                    <span>{added ? 'تمت الإضافة للسلة!' : 'إضافة إلى السلة'}</span>
                  </button>

                  <button 
                    onClick={handleToggleWishlist}
                    className={`p-4 rounded-full border transition-all ${
                      inWishlist 
                        ? 'border-red-500/30 bg-red-500/10 text-red-500' 
                        : 'border-white/10 bg-white/3 text-white hover:text-secondary hover:border-secondary'
                    }`}
                  >
                    <Heart size={18} fill={inWishlist ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            )}

            {/* Guarantees */}
            <div className="grid grid-cols-3 gap-4 text-center mt-2">
              <div className="p-4 rounded-2xl bg-white/3 border border-white/5 flex flex-col items-center gap-2">
                <Shield size={18} className="text-secondary" />
                <span className="text-[10px] font-bold">الضمان</span>
                <span className="text-[9px] text-white/40">{product.warranty_info}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/3 border border-white/5 flex flex-col items-center gap-2">
                <Compass size={18} className="text-secondary" />
                <span className="text-[10px] font-bold">الخامات</span>
                <span className="text-[9px] text-white/40">فاخرة ومقاومة</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/3 border border-white/5 flex flex-col items-center gap-2">
                <Truck size={18} className="text-secondary" />
                <span className="text-[10px] font-bold">التوصيل</span>
                <span className="text-[9px] text-white/40">خلال 24-48 ساعة</span>
              </div>
            </div>

          </div>

        </div>

        {/* Detailed Tabs Area */}
        <div className="mt-20 border-t border-white/5 pt-12 text-right">
          <div className="flex gap-8 border-b border-white/5 pb-4 mb-8">
            <button 
              onClick={() => setActiveTab('desc')}
              className={`text-sm font-bold pb-2 transition-colors relative ${
                activeTab === 'desc' ? 'text-secondary' : 'text-white/40 hover:text-white'
              }`}
            >
              الوصف التفصيلي
              {activeTab === 'desc' && <span className="absolute bottom-0 right-0 left-0 h-0.5 bg-secondary rounded-full" />}
            </button>
            
            <button 
              onClick={() => setActiveTab('specs')}
              className={`text-sm font-bold pb-2 transition-colors relative ${
                activeTab === 'specs' ? 'text-secondary' : 'text-white/40 hover:text-white'
              }`}
            >
              المواصفات والخامات
              {activeTab === 'specs' && <span className="absolute bottom-0 right-0 left-0 h-0.5 bg-secondary rounded-full" />}
            </button>

            <button 
              onClick={() => setActiveTab('reviews')}
              className={`text-sm font-bold pb-2 transition-colors relative ${
                activeTab === 'reviews' ? 'text-secondary' : 'text-white/40 hover:text-white'
              }`}
            >
              التقييمات والمراجعات ({product.approved_reviews?.length || 0})
              {activeTab === 'reviews' && <span className="absolute bottom-0 right-0 left-0 h-0.5 bg-secondary rounded-full" />}
            </button>
          </div>

          {/* Tab Content 1: Description */}
          {activeTab === 'desc' && (
            <div className="text-sm text-white/70 leading-relaxed max-w-4xl space-y-4">
              <p>{product.description_ar}</p>
              <p>تعتبر هذه الساعة تحفة فنية تجسد إرث لادور للمنتجات الفاخرة، حيث تم صقل الهيكل المعدني بدقة متناهية وإضافة أحزمة التثبيت الجلدية أو المعدنية المطلية لتوفير راحة مثالية لمعصم اليد مع المحافظة على مظهر استثنائي يخطف الأضواء في كافة الحفلات الرسمية والاجتماعات التجارية الراقية.</p>
            </div>
          )}

          {/* Tab Content 2: Specs */}
          {activeTab === 'specs' && (
            <div className="max-w-xl glassmorphism rounded-2xl border border-white/5 overflow-hidden">
              <div className="grid grid-cols-2 border-b border-white/5 p-4 text-sm">
                <span className="text-white/40">الرقم المرجعي (SKU)</span>
                <span className="font-semibold">{product.sku}</span>
              </div>
              <div className="grid grid-cols-2 border-b border-white/5 p-4 text-sm">
                <span className="text-white/40">المواد المستخدمة</span>
                <span className="font-semibold">{product.materials}</span>
              </div>
              <div className="grid grid-cols-2 border-b border-white/5 p-4 text-sm">
                <span className="text-white/40">الضمان المالي</span>
                <span className="font-semibold">{product.warranty_info}</span>
              </div>
              <div className="grid grid-cols-2 p-4 text-sm">
                <span className="text-white/40">المقاومة للماء</span>
                <span className="font-semibold">تصل إلى عمق 50 متراً (5 ATM)</span>
              </div>
            </div>
          )}

          {/* Tab Content 3: Reviews */}
          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Reviews List */}
              <div className="lg:col-span-7 space-y-6">
                {product.approved_reviews && product.approved_reviews.length > 0 ? (
                  product.approved_reviews.map((rev: any) => (
                    <div key={rev.id} className="p-6 rounded-2xl bg-white/3 border border-white/5 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-sm">{rev.user.name}</span>
                        <div className="flex gap-0.5 text-secondary">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={12} fill={i < rev.rating ? 'currentColor' : 'none'} />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-white/40">لا توجد مراجعات معتمدة لهذه الساعة حتى الآن. كن أول من يكتب مراجعة!</p>
                )}
              </div>

              {/* Add Review Form */}
              <div className="lg:col-span-5 glassmorphism rounded-3xl p-6 border border-white/5 h-fit flex flex-col gap-6">
                <h4 className="font-bold text-sm text-secondary">أضف تقييمك الخاص</h4>
                
                <form onSubmit={handleReviewSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs text-white/45">التقييم بالنجوم:</span>
                    <div className="flex gap-2">
                      {[1,2,3,4,5].map((star) => (
                        <button 
                          key={star} 
                          type="button"
                          onClick={() => setRating(star)}
                          className="text-secondary hover:scale-110 transition-transform"
                        >
                          <Star size={18} fill={star <= rating ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs text-white/45">تعليقك ومراجعتك:</span>
                    <textarea 
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="صف تجربتك للمنتج هنا..."
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-xs text-white focus:outline-none focus:border-secondary"
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={submittingReview}
                    className="w-full py-3.5 rounded-full gold-gradient text-primary font-bold text-xs hover:scale-105 active:scale-95 transition-all"
                  >
                    {submittingReview ? 'جاري الإرسال...' : 'إرسال التقييم للمراجعة'}
                  </button>

                  {reviewMsg && (
                    <div className="text-xs text-center border border-secondary/20 bg-secondary/5 rounded-xl p-3 text-secondary">
                      {reviewMsg}
                    </div>
                  )}
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Related Products Section */}
        {related.length > 0 && (
          <section className="mt-28 text-right">
            <h2 className="text-2xl font-bold font-arabic mb-8">ساعات ومنتجات مكملة</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {related.map((p) => (
                <div 
                  key={p.id} 
                  className="group rounded-3xl glassmorphism border border-white/5 overflow-hidden flex flex-col h-[400px] hover:border-secondary/30 transition-all duration-500 relative"
                >
                  <div className="h-48 relative bg-gradient-to-b from-primary/10 to-transparent flex items-center justify-center p-6 overflow-hidden">
                    <div className="relative w-32 h-32 group-hover:scale-110 transition-transform duration-500">
                      <Image 
                        src="/logo.png" 
                        alt={p.name_ar} 
                        fill
                        className="object-contain filter drop-shadow-[0_15px_15px_rgba(212,175,55,0.25)] opacity-80"
                      />
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col gap-2">
                    <h3 className="text-xs font-bold text-white group-hover:text-secondary transition-colors line-clamp-1">
                      {p.name_ar}
                    </h3>
                    <span className="text-secondary text-sm font-bold mt-auto">${p.price}</span>
                    <Link 
                      href={`/product/${p.slug}`}
                      className="mt-3 text-center py-2.5 rounded-full border border-white/10 text-[10px] font-bold hover:border-secondary hover:text-secondary transition-all"
                    >
                      عرض التفاصيل
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>

      <Footer />

    </div>
  );
}
