"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Package,
  X,
  Save,
  Loader2,
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
  ChevronDown,
  Tag,
  DollarSign,
  Hash,
  FileText,
  CheckCircle,
  AlertCircle,
  Star,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Product = {
  id: number;
  name_ar: string;
  name_en: string;
  description_ar?: string;
  description_en?: string;
  specifications_ar?: string;
  specifications_en?: string;
  price: number;
  original_price?: number;
  stock_quantity: number;
  sku?: string;
  slug?: string;
  primary_image?: string | { image_path?: string };
  is_active?: boolean;
  is_featured?: boolean;
  category_id?: number;
};

type ImageMode = 'upload' | 'url';

type Toast = { id: number; message: string; type: 'success' | 'error' };

export default function ProductsAdmin() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [imageMode, setImageMode] = useState<ImageMode>('url');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Add Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name_ar: '', name_en: '', description_ar: '', description_en: '',
    specifications_ar: '', specifications_en: '',
    price: 0, original_price: 0, stock_quantity: 0, sku: '',
    is_active: true, is_featured: false
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addImageMode, setAddImageMode] = useState<ImageMode>('url');
  const [addImageUrl, setAddImageUrl] = useState('');
  const [addImagePreview, setAddImagePreview] = useState('');
  const addFileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const fetchProducts = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setProducts(data);
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج نهائياً؟')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      showToast('فشل في حذف المنتج: ' + error.message, 'error');
    } else {
      setProducts(products.filter(p => p.id !== id));
      showToast('تم حذف المنتج بنجاح', 'success');
    }
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct({ ...product });
    const img = typeof product.primary_image === 'string' 
      ? product.primary_image 
      : (product.primary_image as any)?.image_path || '';
    setImageUrl(img);
    setImagePreview(img);
    setImageMode('url');
    setIsEditModalOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>, isAdd = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      if (isAdd) {
        setAddImagePreview(result);
        setAddImageUrl(result);
      } else {
        setImagePreview(result);
        setImageUrl(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async () => {
    if (!selectedProduct) return;
    setEditLoading(true);
    const { error } = await supabase
      .from('products')
      .update({
        'specifications_ar': selectedProduct.specifications_ar,
      'specifications_en': selectedProduct.specifications_en,
      name_ar: selectedProduct.name_ar,
        name_en: selectedProduct.name_en,
        description_ar: selectedProduct.description_ar,
        description_en: selectedProduct.description_en,
        price: selectedProduct.price,
        original_price: selectedProduct.original_price,
        stock_quantity: selectedProduct.stock_quantity,
        sku: selectedProduct.sku,
        is_active: selectedProduct.is_active,
        is_featured: selectedProduct.is_featured,
        primary_image: imageUrl || selectedProduct.primary_image,
      })
      .eq('id', selectedProduct.id);

    if (error) {
      showToast('فشل في تحديث المنتج: ' + error.message, 'error');
    } else {
      showToast('تم حفظ التعديلات بنجاح ✓', 'success');
      setIsEditModalOpen(false);
      fetchProducts();
    }
    setEditLoading(false);
  };

  const handleAddProduct = async () => {
    if (!newProduct.name_ar || !newProduct.price) {
      showToast('يرجى ملء الحقول الإلزامية', 'error');
      return;
    }
    setAddLoading(true);
    const slug = newProduct.name_en?.toLowerCase().replace(/\s+/g, '-') || 
                 `product-${Date.now()}`;
    const { error } = await supabase.from('products').insert({
      ...newProduct,
      slug,
      primary_image: addImageUrl || null,
    });
    if (error) {
      showToast('فشل في إضافة المنتج: ' + error.message, 'error');
    } else {
      showToast('تمت إضافة المنتج بنجاح ✓', 'success');
      setIsAddModalOpen(false);
      setNewProduct({ name_ar: '', name_en: '', description_ar: '', description_en: '', price: 0, original_price: 0, stock_quantity: 0, sku: '', is_active: true, is_featured: false });
      setAddImageUrl('');
      setAddImagePreview('');
      fetchProducts();
    }
    setAddLoading(false);
  };

  const getImageSrc = (product: Product) => {
    if (!product.primary_image) return '';
    return typeof product.primary_image === 'string' 
      ? product.primary_image 
      : (product.primary_image as any)?.image_path || '';
  };

  const filtered = products.filter(p =>
    p.name_ar?.includes(searchTerm) ||
    p.name_en?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku?.includes(searchTerm)
  );

  // Shared input class
  const inputCls = "w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm focus:border-secondary/60 focus:bg-white/8 outline-none transition-all placeholder:text-white/20";
  const labelCls = "text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 block";

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Toast Notifications */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold shadow-2xl backdrop-blur-xl pointer-events-auto ${
                t.type === 'success' 
                  ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400' 
                  : 'bg-red-500/20 border border-red-500/30 text-red-400'
              }`}
            >
              {t.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">إدارة المنتجات</h1>
          <p className="text-white/40 text-sm mt-1">
            {products.length} منتج في الكتالوج · تحكم كامل بالمخزون والمحتوى
          </p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-secondary text-luxury-black hover:bg-secondary-light px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-secondary/20 hover:scale-105 active:scale-95"
        >
          <Plus size={20} />
          إضافة منتج جديد
        </button>
      </section>

      {/* Search */}
      <section>
        <div className="relative group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-secondary transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="ابحث عن منتج بالاسم أو الكود (SKU)..." 
            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pr-12 pl-4 focus:outline-none focus:border-secondary/30 focus:bg-white/10 transition-all font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </section>

      {/* Products Table */}
      <section className="bg-luxury-black border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative min-h-[400px]">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Loader2 className="text-secondary animate-spin mb-4" size={40} />
            <p className="text-white/40 text-sm">جاري تحميل كتالوج المنتجات...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-white/20">
            <Package size={48} className="mb-4" />
            <p className="text-lg font-bold">لا توجد منتجات</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">المنتج</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">SKU</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">السعر</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">المخزون</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40">الحالة</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-widest text-white/40 text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-white/10 bg-white/5 flex-shrink-0">
                          {getImageSrc(product) ? (
                            <Image src={getImageSrc(product)} alt={product.name_ar} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon size={20} className="text-white/20" />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm">{product.name_ar}</span>
                          <span className="text-[11px] text-white/30" dir="ltr">{product.name_en}</span>
                          {product.is_featured && (
                            <span className="flex items-center gap-1 text-[10px] text-secondary mt-0.5">
                              <Star size={10} fill="currentColor" /> مميز
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-white/50">{product.sku || '-'}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-sm">{product.price?.toLocaleString()} ر.ي</span>
                        {product.original_price && product.original_price > product.price && (
                          <span className="text-[11px] text-white/30 line-through">{product.original_price?.toLocaleString()} ر.ي</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Package size={14} className={product.stock_quantity <= 5 ? "text-amber-500" : "text-white/20"} />
                        <span className={`text-sm font-medium ${product.stock_quantity <= 5 ? "text-amber-500" : "text-white"}`}>
                          {product.stock_quantity}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full ${
                        product.is_active !== false 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : 'bg-white/5 text-white/30'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${product.is_active !== false ? 'bg-emerald-400' : 'bg-white/20'}`} />
                        {product.is_active !== false ? 'نشط' : 'مخفي'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity justify-start">
                        {product.slug && (
                          <Link 
                            href={`/product/${product.slug}`} 
                            target="_blank" 
                            title="عرض"
                            className="p-2.5 hover:bg-white/5 rounded-xl text-white/30 hover:text-white transition-all"
                          >
                            <Eye size={16} />
                          </Link>
                        )}
                        <button 
                          onClick={() => openEditModal(product)} 
                          title="تعديل"
                          className="p-2.5 hover:bg-secondary/10 rounded-xl text-white/30 hover:text-secondary transition-all"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)} 
                          title="حذف"
                          className="p-2.5 hover:bg-red-500/10 rounded-xl text-white/30 hover:text-red-500 transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ========== EDIT MODAL ========== */}
      <AnimatePresence>
        {isEditModalOpen && selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg" dir="rtl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: 'spring', damping: 25 }}
              className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#0a0a0a] border border-white/10 rounded-[32px] shadow-2xl custom-scrollbar"
            >
              {/* Modal Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between p-8 pb-6 border-b border-white/5 bg-[#0a0a0a]/95 backdrop-blur-xl">
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
                <div className="text-right">
                  <h2 className="text-xl font-bold">تعديل المنتج</h2>
                  <p className="text-white/30 text-xs mt-0.5">{selectedProduct.name_ar}</p>
                </div>
              </div>

              <div className="p-8 space-y-8">
                {/* Image Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <ImageIcon size={14} /> صورة المنتج
                  </h3>
                  
                  {/* Image Preview */}
                  <div className="relative w-full h-48 rounded-2xl overflow-hidden border-2 border-dashed border-white/10 bg-white/[0.02] flex items-center justify-center group">
                    {imagePreview ? (
                      <>
                        <Image src={imagePreview} alt="معاينة" fill className="object-contain" />
                        <button 
                          onClick={() => { setImagePreview(''); setImageUrl(''); }}
                          className="absolute top-3 left-3 w-8 h-8 flex items-center justify-center rounded-lg bg-black/60 text-white/60 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-3 text-white/20">
                        <ImageIcon size={40} />
                        <p className="text-xs">لا توجد صورة</p>
                      </div>
                    )}
                  </div>

                  {/* Toggle Mode */}
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setImageMode('url')}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${
                        imageMode === 'url' ? 'bg-secondary/10 text-secondary border border-secondary/20' : 'bg-white/5 text-white/30 border border-transparent hover:text-white'
                      }`}
                    >
                      <LinkIcon size={14} /> رابط URL
                    </button>
                    <button 
                      onClick={() => setImageMode('upload')}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${
                        imageMode === 'upload' ? 'bg-secondary/10 text-secondary border border-secondary/20' : 'bg-white/5 text-white/30 border border-transparent hover:text-white'
                      }`}
                    >
                      <Upload size={14} /> رفع من الجهاز
                    </button>
                  </div>

                  {imageMode === 'url' ? (
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => { setImageUrl(e.target.value); setImagePreview(e.target.value); }}
                      placeholder="https://example.com/image.jpg"
                      className={inputCls}
                      dir="ltr"
                    />
                  ) : (
                    <div>
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/*" 
                        className="hidden"
                        onChange={(e) => handleImageFileChange(e, false)}
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 border-dashed text-white/40 hover:text-white hover:border-secondary/30 hover:bg-white/8 transition-all flex items-center justify-center gap-3 text-sm font-bold"
                      >
                        <Upload size={18} />
                        اضغط لرفع الصورة
                      </button>
                    </div>
                  )}
                </div>

                {/* Names */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <Tag size={14} /> اسم المنتج
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>الاسم بالعربية *</label>
                      <input 
                        type="text" 
                        value={selectedProduct.name_ar || ''}
                        onChange={(e) => setSelectedProduct({...selectedProduct, name_ar: e.target.value})}
                        className={inputCls}
                        placeholder="اسم المنتج بالعربية"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>الاسم بالإنجليزية *</label>
                      <input 
                        type="text" 
                        value={selectedProduct.name_en || ''}
                        onChange={(e) => setSelectedProduct({...selectedProduct, name_en: e.target.value})}
                        className={inputCls + " text-left"}
                        dir="ltr"
                        placeholder="Product name in English"
                      />
                    </div>
                  </div>
                </div>

                {/* Descriptions */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <FileText size={14} /> وصف المنتج
                  </h3>
                  <div>
                    <label className={labelCls}>الوصف بالعربية</label>
                    <textarea 
                      value={selectedProduct.description_ar || ''}
                      onChange={(e) => setSelectedProduct({...selectedProduct, description_ar: e.target.value})}
                      className={inputCls + " min-h-[100px] resize-none leading-relaxed"}
                      placeholder="أدخل وصفاً تفصيلياً للمنتج بالعربية..."
                      rows={4}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>الوصف بالإنجليزية</label>
                    <textarea 
                      value={selectedProduct.description_en || ''}
                      onChange={(e) => setSelectedProduct({...selectedProduct, description_en: e.target.value})}
                      className={inputCls + " min-h-[100px] resize-none leading-relaxed text-left"}
                      dir="ltr"
                      placeholder="Enter a detailed product description in English..."
                      rows={4}
                    />
                  </div>
                </div>

                {/* Specifications */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <FileText size={14} /> المواصفات التقنية
                  </h3>
                  <div>
                    <label className={labelCls}>المواصفات بالعربية</label>
                    <textarea
                      value={selectedProduct.specifications_ar || ''}
                      onChange={(e) => setSelectedProduct({...selectedProduct, specifications_ar: e.target.value})}
                      className={inputCls + ' min-h-[100px] resize-none leading-relaxed'}
                      placeholder="مثال: مادة الهيكل: ستانلس ستيل | المقاس: 42مم | مقاومة للماء: 100م..."
                      rows={4}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>المواصفات بالإنجليزية</label>
                    <textarea
                      value={selectedProduct.specifications_en || ''}
                      onChange={(e) => setSelectedProduct({...selectedProduct, specifications_en: e.target.value})}
                      className={inputCls + ' min-h-[100px] resize-none leading-relaxed text-left'}
                      dir="ltr"
                      placeholder="Ex: Case Material: Stainless Steel | Size: 42mm | Water Resistance: 100m..."
                      rows={4}
                    />
                  </div>
                </div>

                {/* Pricing */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <DollarSign size={14} /> التسعير
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>السعر الحالي (ر.ي) *</label>
                      <input 
                        type="number" 
                        value={selectedProduct.price || 0}
                        onChange={(e) => setSelectedProduct({...selectedProduct, price: Number(e.target.value)})}
                        className={inputCls}
                        min={0}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>السعر الأصلي (للخصم)</label>
                      <input 
                        type="number" 
                        value={selectedProduct.original_price || 0}
                        onChange={(e) => setSelectedProduct({...selectedProduct, original_price: Number(e.target.value)})}
                        className={inputCls}
                        min={0}
                      />
                    </div>
                  </div>
                </div>

                {/* Stock & SKU */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <Hash size={14} /> المخزون والكود
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>الكمية المتوفرة *</label>
                      <input 
                        type="number" 
                        value={selectedProduct.stock_quantity || 0}
                        onChange={(e) => setSelectedProduct({...selectedProduct, stock_quantity: Number(e.target.value)})}
                        className={inputCls}
                        min={0}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>رمز المنتج (SKU)</label>
                      <input 
                        type="text" 
                        value={selectedProduct.sku || ''}
                        onChange={(e) => setSelectedProduct({...selectedProduct, sku: e.target.value})}
                        className={inputCls + " text-left font-mono"}
                        dir="ltr"
                        placeholder="LDR-001"
                      />
                    </div>
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40">خيارات العرض</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setSelectedProduct({...selectedProduct, is_active: !selectedProduct.is_active})}
                      className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                        selectedProduct.is_active !== false 
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                          : 'bg-white/5 border-white/5 text-white/30'
                      }`}
                    >
                      {selectedProduct.is_active !== false ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                      <div className="text-right">
                        <p className="text-sm font-bold">نشر المنتج</p>
                        <p className="text-[11px] opacity-60">{selectedProduct.is_active !== false ? 'ظاهر للعملاء' : 'مخفي'}</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setSelectedProduct({...selectedProduct, is_featured: !selectedProduct.is_featured})}
                      className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                        selectedProduct.is_featured 
                          ? 'bg-secondary/10 border-secondary/20 text-secondary' 
                          : 'bg-white/5 border-white/5 text-white/30'
                      }`}
                    >
                      <Star size={24} fill={selectedProduct.is_featured ? 'currentColor' : 'none'} />
                      <div className="text-right">
                        <p className="text-sm font-bold">منتج مميز</p>
                        <p className="text-[11px] opacity-60">{selectedProduct.is_featured ? 'يظهر في الرئيسية' : 'عادي'}</p>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 p-6 border-t border-white/5 bg-[#0a0a0a]/95 backdrop-blur-xl flex gap-4">
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-white/40 hover:text-white font-bold text-sm transition-all"
                >
                  إلغاء
                </button>
                <button 
                  onClick={handleSaveEdit}
                  disabled={editLoading}
                  className="flex-[2] py-4 rounded-2xl bg-secondary text-luxury-black font-bold flex items-center justify-center gap-3 hover:bg-secondary-light disabled:opacity-50 transition-all shadow-xl shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {editLoading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  حفظ التعديلات
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========== ADD PRODUCT MODAL ========== */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg" dir="rtl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: 'spring', damping: 25 }}
              className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#0a0a0a] border border-white/10 rounded-[32px] shadow-2xl custom-scrollbar"
            >
              {/* Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between p-8 pb-6 border-b border-white/5 bg-[#0a0a0a]/95 backdrop-blur-xl">
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
                <div className="text-right">
                  <h2 className="text-xl font-bold">إضافة منتج جديد</h2>
                  <p className="text-white/30 text-xs mt-0.5">أضف منتجاً جديداً إلى الكتالوج</p>
                </div>
              </div>

              <div className="p-8 space-y-8">
                {/* Image */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <ImageIcon size={14} /> صورة المنتج
                  </h3>
                  <div className="relative w-full h-44 rounded-2xl overflow-hidden border-2 border-dashed border-white/10 bg-white/[0.02] flex items-center justify-center group">
                    {addImagePreview ? (
                      <>
                        <Image src={addImagePreview} alt="معاينة" fill className="object-contain" />
                        <button 
                          onClick={() => { setAddImagePreview(''); setAddImageUrl(''); }}
                          className="absolute top-3 left-3 w-8 h-8 flex items-center justify-center rounded-lg bg-black/60 text-white/60 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-3 text-white/20">
                        <ImageIcon size={40} />
                        <p className="text-xs">لا توجد صورة بعد</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setAddImageMode('url')}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${addImageMode === 'url' ? 'bg-secondary/10 text-secondary border border-secondary/20' : 'bg-white/5 text-white/30 border border-transparent hover:text-white'}`}
                    >
                      <LinkIcon size={14} /> رابط URL
                    </button>
                    <button 
                      onClick={() => setAddImageMode('upload')}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${addImageMode === 'upload' ? 'bg-secondary/10 text-secondary border border-secondary/20' : 'bg-white/5 text-white/30 border border-transparent hover:text-white'}`}
                    >
                      <Upload size={14} /> رفع من الجهاز
                    </button>
                  </div>
                  {addImageMode === 'url' ? (
                    <input type="url" value={addImageUrl} onChange={(e) => { setAddImageUrl(e.target.value); setAddImagePreview(e.target.value); }} placeholder="https://example.com/image.jpg" className={inputCls} dir="ltr" />
                  ) : (
                    <div>
                      <input ref={addFileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageFileChange(e, true)} />
                      <button onClick={() => addFileInputRef.current?.click()} className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 border-dashed text-white/40 hover:text-white hover:border-secondary/30 transition-all flex items-center justify-center gap-3 text-sm font-bold">
                        <Upload size={18} /> اضغط لرفع الصورة
                      </button>
                    </div>
                  )}
                </div>

                {/* Names */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2"><Tag size={14} /> اسم المنتج</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>الاسم بالعربية *</label>
                      <input type="text" value={newProduct.name_ar || ''} onChange={(e) => setNewProduct({...newProduct, name_ar: e.target.value})} className={inputCls} placeholder="اسم المنتج بالعربية" />
                    </div>
                    <div>
                      <label className={labelCls}>الاسم بالإنجليزية</label>
                      <input type="text" value={newProduct.name_en || ''} onChange={(e) => setNewProduct({...newProduct, name_en: e.target.value})} className={inputCls + " text-left"} dir="ltr" placeholder="Product name in English" />
                    </div>
                  </div>
                </div>

                {/* Descriptions */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2"><FileText size={14} /> الوصف</h3>
                  <div>
                    <label className={labelCls}>الوصف بالعربية</label>
                    <textarea value={newProduct.description_ar || ''} onChange={(e) => setNewProduct({...newProduct, description_ar: e.target.value})} className={inputCls + " min-h-[90px] resize-none"} placeholder="وصف المنتج بالعربية..." rows={3} />
                  </div>
                  <div>
                    <label className={labelCls}>الوصف بالإنجليزية</label>
                    <textarea value={newProduct.description_en || ''} onChange={(e) => setNewProduct({...newProduct, description_en: e.target.value})} className={inputCls + " min-h-[90px] resize-none text-left"} dir="ltr" placeholder="Product description in English..." rows={3} />
                  </div>
                </div>

                {/* Specifications */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2"><FileText size={14} /> المواصفات</h3>
                  <div>
                    <label className={labelCls}>المواصفات بالعربية</label>
                    <textarea value={newProduct.specifications_ar || ''} onChange={(e) => setNewProduct({...newProduct, specifications_ar: e.target.value})} className={inputCls + ' min-h-[90px] resize-none'} placeholder="مواصفات المنتج بالعربية..." rows={3} />
                  </div>
                  <div>
                    <label className={labelCls}>المواصفات بالإنجليزية</label>
                    <textarea value={newProduct.specifications_en || ''} onChange={(e) => setNewProduct({...newProduct, specifications_en: e.target.value})} className={inputCls + ' min-h-[90px] resize-none text-left'} dir="ltr" placeholder="Product specifications in English..." rows={3} />
                  </div>
                </div>

                {/* Pricing & Stock */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white/40 flex items-center gap-2"><DollarSign size={14} /> السعر والمخزون</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className={labelCls}>السعر (ر.ي) *</label>
                      <input type="number" value={newProduct.price || 0} onChange={(e) => setNewProduct({...newProduct, price: Number(e.target.value)})} className={inputCls} min={0} />
                    </div>
                    <div>
                      <label className={labelCls}>السعر الأصلي</label>
                      <input type="number" value={newProduct.original_price || 0} onChange={(e) => setNewProduct({...newProduct, original_price: Number(e.target.value)})} className={inputCls} min={0} />
                    </div>
                    <div>
                      <label className={labelCls}>الكمية *</label>
                      <input type="number" value={newProduct.stock_quantity || 0} onChange={(e) => setNewProduct({...newProduct, stock_quantity: Number(e.target.value)})} className={inputCls} min={0} />
                    </div>
                    <div>
                      <label className={labelCls}>رمز SKU</label>
                      <input type="text" value={newProduct.sku || ''} onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})} className={inputCls + " text-left font-mono"} dir="ltr" placeholder="LDR-001" />
                    </div>
                  </div>
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setNewProduct({...newProduct, is_active: !newProduct.is_active})} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${newProduct.is_active ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/5 text-white/30'}`}>
                    {newProduct.is_active ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                    <div className="text-right"><p className="text-sm font-bold">نشر المنتج</p><p className="text-[11px] opacity-60">{newProduct.is_active ? 'ظاهر' : 'مخفي'}</p></div>
                  </button>
                  <button onClick={() => setNewProduct({...newProduct, is_featured: !newProduct.is_featured})} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${newProduct.is_featured ? 'bg-secondary/10 border-secondary/20 text-secondary' : 'bg-white/5 border-white/5 text-white/30'}`}>
                    <Star size={24} fill={newProduct.is_featured ? 'currentColor' : 'none'} />
                    <div className="text-right"><p className="text-sm font-bold">منتج مميز</p><p className="text-[11px] opacity-60">{newProduct.is_featured ? 'في الرئيسية' : 'عادي'}</p></div>
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 p-6 border-t border-white/5 bg-[#0a0a0a]/95 backdrop-blur-xl flex gap-4">
                <button onClick={() => setIsAddModalOpen(false)} className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-white/40 hover:text-white font-bold text-sm transition-all">إلغاء</button>
                <button onClick={handleAddProduct} disabled={addLoading} className="flex-[2] py-4 rounded-2xl bg-secondary text-luxury-black font-bold flex items-center justify-center gap-3 hover:bg-secondary-light disabled:opacity-50 transition-all shadow-xl shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98]">
                  {addLoading ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                  إضافة المنتج
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
