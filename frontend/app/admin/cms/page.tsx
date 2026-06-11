"use client";

import React, { useState, useRef } from 'react';
import { 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Edit, 
  Eye, 
  Save,
  X,
  Upload,
  Link as LinkIcon,
  Layout,
  CheckCircle,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  GripVertical,
  Loader2
} from 'lucide-react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

type Banner = {
  id: number;
  title: string;
  subtitle?: string;
  section: string;
  status: 'نشط' | 'مسودة';
  image?: string;
  link?: string;
  last_modified: string;
};

type Toast = { id: number; message: string; type: 'success' | 'error' };

const INITIAL_BANNERS: Banner[] = [
  { id: 1, title: 'مجموعة رولكس الملكية', subtitle: 'اكتشف الفخامة الحقيقية', section: 'Hero', status: 'نشط', last_modified: 'منذ 3 أيام', link: '/', image: '' },
  { id: 2, title: 'عروض الشتاء - الساعات الذهبية', subtitle: 'خصومات تصل إلى 30%', section: 'Promotion', status: 'نشط', last_modified: 'منذ يومين', link: '/collections', image: '' },
  { id: 3, title: 'إكسسوارات لادور الأصلية', subtitle: 'تشكيلة حصرية', section: 'Categories', status: 'مسودة', last_modified: 'منذ ساعة', link: '/collections', image: '' },
];

const SECTION_OPTIONS = ['Hero', 'Promotion', 'Categories', 'Footer', 'Popup'];

export default function CMSAdmin() {
  const [banners, setBanners] = useState<Banner[]>(INITIAL_BANNERS);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewBanner, setIsNewBanner] = useState(false);
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const openAdd = () => {
    setEditingBanner({ id: Date.now(), title: '', subtitle: '', section: 'Hero', status: 'مسودة', last_modified: 'الآن', link: '', image: '' });
    setIsNewBanner(true);
    setIsModalOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditingBanner({ ...banner });
    setIsNewBanner(false);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!editingBanner?.title) { showToast('يرجى إدخال عنوان البنر', 'error'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    if (isNewBanner) {
      setBanners(prev => [...prev, { ...editingBanner, last_modified: 'الآن' }]);
    } else {
      setBanners(prev => prev.map(b => b.id === editingBanner?.id ? { ...editingBanner, last_modified: 'الآن' } : b));
    }
    setSaving(false);
    setIsModalOpen(false);
    showToast(isNewBanner ? 'تمت إضافة البنر بنجاح ✓' : 'تم تحديث البنر بنجاح ✓', 'success');
  };

  const handleDelete = (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا البنر؟')) return;
    setBanners(prev => prev.filter(b => b.id !== id));
    showToast('تم حذف البنر', 'success');
  };

  const toggleStatus = (id: number) => {
    setBanners(prev => prev.map(b => b.id === id
      ? { ...b, status: b.status === 'نشط' ? 'مسودة' : 'نشط', last_modified: 'الآن' }
      : b
    ));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingBanner) return;
    const reader = new FileReader();
    reader.onload = ev => setEditingBanner({ ...editingBanner, image: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const activeCount = banners.filter(b => b.status === 'نشط').length;
  const draftCount = banners.filter(b => b.status === 'مسودة').length;

  const inputCls = "w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm focus:border-secondary/60 outline-none transition-all placeholder:text-white/20";
  const labelCls = "text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 block";

  return (
    <div className="space-y-8 text-right" dir="rtl">

      {/* Toasts */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold shadow-2xl backdrop-blur-xl pointer-events-auto ${
                t.type === 'success' ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400' : 'bg-red-500/20 border border-red-500/30 text-red-400'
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
          <h1 className="text-3xl font-bold tracking-tight">إدارة المحتوى والبنرات</h1>
          <p className="text-white/40 text-sm mt-1">التحكم في الصور والرسائل التسويقية في واجهة المتجر.</p>
        </div>
        <button
          onClick={openAdd}
          className="bg-secondary text-luxury-black hover:bg-secondary-light px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-secondary/20 hover:scale-105 active:scale-95"
        >
          <Plus size={20} />
          إضافة بنر جديد
        </button>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-4">
        {[
          { label: 'إجمالي البنرات', value: banners.length, color: 'text-white' },
          { label: 'البنرات النشطة', value: activeCount, color: 'text-emerald-400' },
          { label: 'المسودات', value: draftCount, color: 'text-white/40' },
        ].map((s, i) => (
          <div key={i} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-center">
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-[11px] text-white/30 mt-1 uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Banners List */}
      <section className="space-y-4">
        <h3 className="text-sm font-black uppercase tracking-widest text-white/30 flex items-center gap-2">
          <ImageIcon size={14} /> البنرات والإعلانات
        </h3>
        {banners.map((banner) => (
          <motion.div
            key={banner.id}
            layout
            className="flex items-center gap-5 p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group"
          >
            {/* Drag handle */}
            <GripVertical size={16} className="text-white/10 cursor-grab flex-shrink-0" />

            {/* Thumbnail */}
            <div className="w-16 h-12 rounded-xl overflow-hidden bg-white/5 border border-white/10 flex-shrink-0 flex items-center justify-center">
              {banner.image ? (
                <Image src={banner.image} alt={banner.title} width={64} height={48} className="object-cover w-full h-full" />
              ) : (
                <ImageIcon size={20} className="text-white/20" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 text-right">
              <p className="font-bold text-sm truncate">{banner.title}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[10px] text-white/30 uppercase font-black">{banner.section}</span>
                <span className="text-[10px] text-white/20">·</span>
                <span className="text-[10px] text-white/20">{banner.last_modified}</span>
              </div>
            </div>

            {/* Status Badge */}
            <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full flex-shrink-0 ${
              banner.status === 'نشط' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-white/30'
            }`}>
              {banner.status}
            </span>

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => toggleStatus(banner.id)}
                title="تبديل الحالة"
                className="p-2.5 hover:bg-white/5 rounded-xl text-white/30 hover:text-white transition-all"
              >
                {banner.status === 'نشط' ? <ToggleRight size={18} className="text-emerald-400" /> : <ToggleLeft size={18} />}
              </button>
              <button onClick={() => openEdit(banner)} title="تعديل" className="p-2.5 hover:bg-secondary/10 rounded-xl text-white/30 hover:text-secondary transition-all">
                <Edit size={16} />
              </button>
              <button onClick={() => handleDelete(banner.id)} title="حذف" className="p-2.5 hover:bg-red-500/10 rounded-xl text-white/30 hover:text-red-400 transition-all">
                <Trash2 size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Sections Legend */}
      <section className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
        <h3 className="text-sm font-black uppercase tracking-widest text-white/30 flex items-center gap-2 mb-4">
          <Layout size={14} /> مقاطع الموقع
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {SECTION_OPTIONS.map(sec => {
            const count = banners.filter(b => b.section === sec).length;
            return (
              <div key={sec} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-[11px] font-black text-white/60 uppercase tracking-wider">{sec}</span>
                <span className="text-xs font-bold text-secondary">{count} بنر</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== EDIT/ADD MODAL ===== */}
      <AnimatePresence>
        {isModalOpen && editingBanner && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg" dir="rtl">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: 'spring', damping: 25 }}
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#0a0a0a] border border-white/10 rounded-[32px] shadow-2xl custom-scrollbar"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-8 pb-6 border-b border-white/5">
                <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all">
                  <X size={20} />
                </button>
                <div className="text-right">
                  <h2 className="text-xl font-bold">{isNewBanner ? 'إضافة بنر جديد' : 'تعديل البنر'}</h2>
                </div>
              </div>

              <div className="p-8 space-y-6">
                {/* Image */}
                <div className="space-y-3">
                  <label className={labelCls}>صورة البنر</label>
                  <div className="relative w-full h-40 rounded-2xl overflow-hidden border-2 border-dashed border-white/10 bg-white/[0.02] flex items-center justify-center group">
                    {editingBanner.image ? (
                      <>
                        <Image src={editingBanner.image} alt="معاينة" fill className="object-cover" />
                        <button
                          onClick={() => setEditingBanner({ ...editingBanner, image: '' })}
                          className="absolute top-3 left-3 w-8 h-8 flex items-center justify-center rounded-lg bg-black/60 text-white/60 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <div className="text-white/20 flex flex-col items-center gap-2">
                        <ImageIcon size={36} />
                        <p className="text-xs">لا توجد صورة</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setImageMode('url')} className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${imageMode === 'url' ? 'bg-secondary/10 text-secondary border border-secondary/20' : 'bg-white/5 text-white/30 border border-transparent'}`}>
                      <LinkIcon size={12} /> رابط URL
                    </button>
                    <button onClick={() => setImageMode('upload')} className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${imageMode === 'upload' ? 'bg-secondary/10 text-secondary border border-secondary/20' : 'bg-white/5 text-white/30 border border-transparent'}`}>
                      <Upload size={12} /> رفع صورة
                    </button>
                  </div>
                  {imageMode === 'url' ? (
                    <input
                      type="url"
                      value={editingBanner.image || ''}
                      onChange={(e) => setEditingBanner({ ...editingBanner, image: e.target.value })}
                      placeholder="https://example.com/banner.jpg"
                      className={inputCls}
                      dir="ltr"
                    />
                  ) : (
                    <div>
                      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                      <button onClick={() => fileRef.current?.click()} className="w-full py-4 rounded-2xl bg-white/5 border border-dashed border-white/10 text-white/40 hover:text-white hover:border-secondary/30 transition-all flex items-center justify-center gap-3 text-sm font-bold">
                        <Upload size={18} /> اضغط لرفع الصورة
                      </button>
                    </div>
                  )}
                </div>

                {/* Fields */}
                <div>
                  <label className={labelCls}>عنوان البنر *</label>
                  <input type="text" value={editingBanner.title} onChange={e => setEditingBanner({ ...editingBanner, title: e.target.value })} className={inputCls} placeholder="عنوان البنر الرئيسي" />
                </div>
                <div>
                  <label className={labelCls}>العنوان الفرعي</label>
                  <input type="text" value={editingBanner.subtitle || ''} onChange={e => setEditingBanner({ ...editingBanner, subtitle: e.target.value })} className={inputCls} placeholder="نص داعم للبنر" />
                </div>
                <div>
                  <label className={labelCls}>رابط الزر (URL)</label>
                  <input type="text" value={editingBanner.link || ''} onChange={e => setEditingBanner({ ...editingBanner, link: e.target.value })} className={inputCls} dir="ltr" placeholder="/collections" />
                </div>
                <div>
                  <label className={labelCls}>القسم</label>
                  <select value={editingBanner.section} onChange={e => setEditingBanner({ ...editingBanner, section: e.target.value })} className={inputCls + " appearance-none cursor-pointer"}>
                    {SECTION_OPTIONS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                  <span className="font-bold text-sm">نشر البنر فوراً</span>
                  <button
                    onClick={() => setEditingBanner({ ...editingBanner, status: editingBanner.status === 'نشط' ? 'مسودة' : 'نشط' })}
                    className={`relative w-12 h-6 rounded-full transition-all ${editingBanner.status === 'نشط' ? 'bg-secondary' : 'bg-white/10'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${editingBanner.status === 'نشط' ? 'right-1' : 'right-7'}`} />
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-white/5 flex gap-4">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-white/40 hover:text-white font-bold text-sm transition-all">إلغاء</button>
                <button onClick={handleSave} disabled={saving} className="flex-[2] py-4 rounded-2xl bg-secondary text-luxury-black font-bold flex items-center justify-center gap-2 hover:bg-secondary-light disabled:opacity-50 transition-all shadow-lg shadow-secondary/20">
                  {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  {isNewBanner ? 'إضافة البنر' : 'حفظ التعديلات'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
