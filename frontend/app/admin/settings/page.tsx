"use client";

import React, { useState } from 'react';
import { 
  Store, 
  Bell, 
  Shield, 
  CreditCard,
  Save,
  Lock,
  Smartphone,
  ToggleLeft,
  ToggleRight,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Wallet,
  Banknote,
  Phone,
  Globe,
  AtSign,
  Hash,
  Mail,
  MessageSquare,
  ShoppingBag,
  Package,
  Star,
  Tag,
  User,
  Key,
  Loader2,
  ChevronRight,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Toast = { id: number; message: string; type: 'success' | 'error' };

// ---- Toggle Component ----
function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0 ${
        checked ? 'bg-secondary shadow-[0_0_16px_rgba(212,175,55,0.4)]' : 'bg-white/10'
      }`}
    >
      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-all duration-300 ${
        checked ? 'right-1 translate-x-0' : 'right-7'
      }`} />
    </button>
  );
}

// ---- Section Wrapper ----
function Section({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 space-y-6"
    >
      <h3 className="text-base font-black uppercase tracking-widest text-white/60 flex items-center gap-3">
        <span className="w-8 h-8 rounded-xl bg-secondary/10 flex items-center justify-center">
          <Icon size={16} className="text-secondary" />
        </span>
        {title}
      </h3>
      <div className="space-y-5">{children}</div>
    </motion.div>
  );
}

// ---- Input Component ----
function Field({ label, type = 'text', value, onChange, dir, placeholder }: any) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  return (
    <div className="flex flex-col gap-2">
      <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">{label}</label>
      <div className="relative">
        <input
          type={isPassword && !show ? 'password' : 'text'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          dir={dir}
          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm focus:border-secondary/60 focus:bg-white/8 outline-none transition-all placeholder:text-white/20"
        />
        {isPassword && (
          <button
            onClick={() => setShow(!show)}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </div>
  );
}

export default function SettingsAdmin() {
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // General Settings
  const [general, setGeneral] = useState({
    storeName: 'LADOR Luxury Store',
    storeNameAr: 'متجر لادور الفاخر',
    email: 'admin@lador.store',
    whatsapp: '967784119326',
    currency: 'YER',
    instagram: '@lador.store',
    snapchat: '@ladorstore',
    twitter: '@ladorstore',
    address: 'عدن، اليمن',
  });

  // Payment Methods
  const [payments, setPayments] = useState({
    kuraimi: true,
    cahCash: true,
    bankTransfer: false,
    cashOnDelivery: true,
    visa: false,
    floosy: true,
  });

  const paymentMethods = [
    { key: 'kuraimi', name: 'بنك الكريمي', nameEn: 'Kuraimi Bank', icon: Banknote, color: 'text-emerald-400', desc: 'نقل بنكي عبر بنك الكريمي الإسلامي' },
    { key: 'cahCash', name: 'كاش كاش', nameEn: 'CahCash', icon: Wallet, color: 'text-blue-400', desc: 'المحفظة الرقمية CahCash' },
    { key: 'floosy', name: 'فلوسي', nameEn: 'Floosy', icon: Smartphone, color: 'text-purple-400', desc: 'خدمة فلوسي للمدفوعات المحمولة' },
    { key: 'cashOnDelivery', name: 'الدفع عند الاستلام', nameEn: 'Cash on Delivery', icon: Package, color: 'text-secondary', desc: 'يدفع العميل عند وصول الطلب' },
    { key: 'bankTransfer', name: 'حوالة بنكية', nameEn: 'Bank Transfer', icon: CreditCard, color: 'text-amber-400', desc: 'تحويل مباشر إلى الحساب البنكي' },
    { key: 'visa', name: 'بطاقة ائتمانية', nameEn: 'Visa / Mastercard', icon: CreditCard, color: 'text-rose-400', desc: 'قبول بطاقات Visa و Mastercard' },
  ];

  // Notification Settings
  const [notifications, setNotifications] = useState({
    newOrder: true,
    orderShipped: true,
    lowStock: true,
    newReview: false,
    newCustomer: true,
    paymentFailed: true,
    orderCancelled: true,
    dailyReport: false,
  });

  const notificationItems = [
    { key: 'newOrder', label: 'طلب جديد', desc: 'إشعار عند استلام أي طلب جديد', icon: ShoppingBag },
    { key: 'orderShipped', label: 'تأكيد الشحن', desc: 'إشعار عند شحن الطلب', icon: Package },
    { key: 'orderCancelled', label: 'إلغاء الطلب', desc: 'إشعار عند إلغاء طلب من قبل العميل', icon: AlertCircle },
    { key: 'paymentFailed', label: 'فشل الدفع', desc: 'تنبيه عند فشل عملية دفع', icon: CreditCard },
    { key: 'lowStock', label: 'نقص المخزون', desc: 'تنبيه عند انخفاض المخزون لأقل من 5', icon: AlertCircle },
    { key: 'newCustomer', label: 'عميل جديد', desc: 'إشعار عند تسجيل عميل جديد', icon: User },
    { key: 'newReview', label: 'تقييم جديد', desc: 'إشعار عند إضافة تقييم للمنتج', icon: Star },
    { key: 'dailyReport', label: 'التقرير اليومي', desc: 'استلام ملخص يومي على البريد الإلكتروني', icon: Mail },
  ];

  // Security
  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactor: false,
    loginAlert: true,
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 1200));
    setSaving(false);
    showToast('تم حفظ الإعدادات بنجاح ✓', 'success');
  };

  const tabs = [
    { id: 'general', name: 'إعدادات المتجر', icon: Store },
    { id: 'payments', name: 'طرق الدفع', icon: CreditCard },
    { id: 'notifications', name: 'الإشعارات', icon: Bell },
    { id: 'security', name: 'الأمان', icon: Shield },
  ];

  return (
    <div className="space-y-8 text-right" dir="rtl">

      {/* Toast Notifications */}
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
          <h1 className="text-3xl font-bold tracking-tight">الإعدادات والتهيئة</h1>
          <p className="text-white/40 text-sm mt-1">تحكم كامل بإعدادات متجر لادور الفاخر.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-secondary text-luxury-black hover:bg-secondary-light px-8 py-4 rounded-2xl font-bold flex items-center gap-3 transition-all shadow-xl shadow-secondary/20 hover:scale-105 active:scale-95 disabled:opacity-70"
        >
          {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
          {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </button>
      </section>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:w-60 flex flex-col gap-2 flex-shrink-0">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all text-sm group ${
                activeTab === tab.id 
                  ? 'bg-secondary/10 text-secondary border border-secondary/20 shadow-[0_0_20px_rgba(212,175,55,0.08)]' 
                  : 'text-white/40 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              <tab.icon size={18} className="flex-shrink-0" />
              {tab.name}
              {activeTab === tab.id && <ChevronRight size={14} className="mr-auto opacity-40" />}
            </button>
          ))}
        </aside>

        {/* Content */}
        <div className="flex-1 space-y-6">
          <AnimatePresence mode="wait">

            {/* ===== GENERAL ===== */}
            {activeTab === 'general' && (
              <motion.div key="general" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <Section title="بيانات المتجر الأساسية" icon={Store}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field label="اسم المتجر (عربي)" value={general.storeNameAr} onChange={(e: any) => setGeneral({...general, storeNameAr: e.target.value})} placeholder="متجر لادور الفاخر" />
                    <Field label="اسم المتجر (إنجليزي)" value={general.storeName} onChange={(e: any) => setGeneral({...general, storeName: e.target.value})} dir="ltr" placeholder="LADOR Luxury Store" />
                    <Field label="البريد الإلكتروني الرسمي" type="email" value={general.email} onChange={(e: any) => setGeneral({...general, email: e.target.value})} dir="ltr" placeholder="admin@lador.store" />
                    <Field label="رقم واتساب الطلبات" value={general.whatsapp} onChange={(e: any) => setGeneral({...general, whatsapp: e.target.value})} dir="ltr" placeholder="967784119326" />
                    <Field label="العنوان" value={general.address} onChange={(e: any) => setGeneral({...general, address: e.target.value})} placeholder="المدينة، الدولة" />
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">العملة الافتراضية</label>
                      <select
                        value={general.currency}
                        onChange={(e) => setGeneral({...general, currency: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm focus:border-secondary/60 outline-none transition-all appearance-none cursor-pointer"
                      >
                        <option value="YER">ريال يمني (YER)</option>
                        <option value="USD">دولار أمريكي (USD)</option>
                        <option value="SAR">ريال سعودي (SAR)</option>
                      </select>
                    </div>
                  </div>
                </Section>

                <Section title="روابط التواصل الاجتماعي" icon={Globe}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center flex-shrink-0">
                        <AtSign size={18} className="text-pink-400" />
                      </div>
                      <Field label="إنستغرام" value={general.instagram} onChange={(e: any) => setGeneral({...general, instagram: e.target.value})} dir="ltr" placeholder="@username" />
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center flex-shrink-0">
                        <Smartphone size={18} className="text-yellow-400" />
                      </div>
                      <Field label="سناب شات" value={general.snapchat} onChange={(e: any) => setGeneral({...general, snapchat: e.target.value})} dir="ltr" placeholder="@username" />
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center flex-shrink-0">
                        <Hash size={18} className="text-sky-400" />
                      </div>
                      <Field label="تويتر / X" value={general.twitter} onChange={(e: any) => setGeneral({...general, twitter: e.target.value})} dir="ltr" placeholder="@username" />
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center flex-shrink-0">
                        <MessageSquare size={18} className="text-green-400" />
                      </div>
                      <Field label="واتساب" value={general.whatsapp} onChange={(e: any) => setGeneral({...general, whatsapp: e.target.value})} dir="ltr" placeholder="967xxxxxxxxx" />
                    </div>
                  </div>
                </Section>
              </motion.div>
            )}

            {/* ===== PAYMENTS ===== */}
            {activeTab === 'payments' && (
              <motion.div key="payments" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <Section title="طرق الدفع المتاحة" icon={CreditCard}>
                  <p className="text-white/30 text-xs -mt-2">فعّل أو عطّل طرق الدفع التي يراها العملاء في خطوة الدفع.</p>
                  <div className="space-y-3">
                    {paymentMethods.map(method => (
                      <div
                        key={method.key}
                        className={`flex items-center gap-5 p-5 rounded-2xl border transition-all duration-300 ${
                          payments[method.key as keyof typeof payments]
                            ? 'bg-white/[0.03] border-white/10'
                            : 'bg-white/[0.01] border-white/5 opacity-50'
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center flex-shrink-0 ${method.color}`}>
                          <method.icon size={22} />
                        </div>
                        <div className="flex-1 text-right">
                          <p className="font-bold text-sm">{method.name}</p>
                          <p className="text-[11px] text-white/30 mt-0.5">{method.desc}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-full ${
                            payments[method.key as keyof typeof payments] 
                              ? 'bg-emerald-500/10 text-emerald-400' 
                              : 'bg-white/5 text-white/20'
                          }`}>
                            {payments[method.key as keyof typeof payments] ? 'مفعّل' : 'معطّل'}
                          </span>
                          <Toggle
                            checked={payments[method.key as keyof typeof payments]}
                            onChange={() => setPayments({...payments, [method.key]: !payments[method.key as keyof typeof payments]})}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Section>

                {/* Active count summary */}
                <div className="flex items-center gap-3 p-5 rounded-2xl bg-secondary/5 border border-secondary/10">
                  <Zap size={18} className="text-secondary flex-shrink-0" />
                  <p className="text-sm text-white/60">
                    <span className="text-secondary font-bold">
                      {Object.values(payments).filter(Boolean).length}
                    </span>
                    {' '}طرق دفع مفعّلة من أصل{' '}
                    <span className="text-white/80 font-bold">{paymentMethods.length}</span>
                  </p>
                </div>
              </motion.div>
            )}

            {/* ===== NOTIFICATIONS ===== */}
            {activeTab === 'notifications' && (
              <motion.div key="notifications" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <Section title="إعدادات الإشعارات" icon={Bell}>
                  <p className="text-white/30 text-xs -mt-2">تحكم بالأحداث التي تريد تلقي إشعار بها.</p>
                  <div className="space-y-3">
                    {notificationItems.map(item => (
                      <div
                        key={item.key}
                        className={`flex items-center gap-5 p-5 rounded-2xl border transition-all cursor-pointer ${
                          notifications[item.key as keyof typeof notifications]
                            ? 'bg-white/[0.03] border-white/10'
                            : 'bg-white/[0.01] border-white/5'
                        }`}
                        onClick={() => setNotifications({...notifications, [item.key]: !notifications[item.key as keyof typeof notifications]})}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                          notifications[item.key as keyof typeof notifications] 
                            ? 'bg-secondary/10 text-secondary' 
                            : 'bg-white/5 text-white/20'
                        }`}>
                          <item.icon size={18} />
                        </div>
                        <div className="flex-1 text-right">
                          <p className={`font-bold text-sm transition-colors ${notifications[item.key as keyof typeof notifications] ? 'text-white' : 'text-white/40'}`}>
                            {item.label}
                          </p>
                          <p className="text-[11px] text-white/30 mt-0.5">{item.desc}</p>
                        </div>
                        <Toggle
                          checked={notifications[item.key as keyof typeof notifications]}
                          onChange={() => setNotifications({...notifications, [item.key]: !notifications[item.key as keyof typeof notifications]})}
                        />
                      </div>
                    ))}
                  </div>
                </Section>

                {/* Active count */}
                <div className="flex items-center gap-3 p-5 rounded-2xl bg-secondary/5 border border-secondary/10">
                  <Bell size={18} className="text-secondary flex-shrink-0" />
                  <p className="text-sm text-white/60">
                    <span className="text-secondary font-bold">
                      {Object.values(notifications).filter(Boolean).length}
                    </span>
                    {' '}إشعارات مفعّلة من أصل{' '}
                    <span className="text-white/80 font-bold">{notificationItems.length}</span>
                  </p>
                </div>
              </motion.div>
            )}

            {/* ===== SECURITY ===== */}
            {activeTab === 'security' && (
              <motion.div key="security" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <Section title="تغيير كلمة المرور" icon={Lock}>
                  <div className="space-y-4">
                    <Field label="كلمة المرور الحالية" type="password" value={security.currentPassword} onChange={(e: any) => setSecurity({...security, currentPassword: e.target.value})} placeholder="أدخل كلمة المرور الحالية" />
                    <Field label="كلمة المرور الجديدة" type="password" value={security.newPassword} onChange={(e: any) => setSecurity({...security, newPassword: e.target.value})} placeholder="أدخل كلمة مرور جديدة قوية" />
                    <Field label="تأكيد كلمة المرور الجديدة" type="password" value={security.confirmPassword} onChange={(e: any) => setSecurity({...security, confirmPassword: e.target.value})} placeholder="أعد كتابة كلمة المرور الجديدة" />
                    {security.newPassword && security.confirmPassword && security.newPassword !== security.confirmPassword && (
                      <div className="flex items-center gap-2 text-red-400 text-xs font-bold">
                        <AlertCircle size={14} /> كلمتا المرور غير متطابقتين
                      </div>
                    )}
                    {security.newPassword && security.confirmPassword && security.newPassword === security.confirmPassword && (
                      <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                        <CheckCircle size={14} /> كلمتا المرور متطابقتان
                      </div>
                    )}
                    <button
                      onClick={() => showToast('تم تغيير كلمة المرور بنجاح ✓', 'success')}
                      disabled={!security.newPassword || security.newPassword !== security.confirmPassword}
                      className="w-full py-4 rounded-2xl bg-secondary text-luxury-black font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-secondary-light transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-secondary/10"
                    >
                      <Key size={18} />
                      تغيير كلمة المرور
                    </button>
                  </div>
                </Section>

                <Section title="إعدادات الأمان المتقدمة" icon={Shield}>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                      <div className="text-right">
                        <p className="font-bold text-sm">المصادقة الثنائية (2FA)</p>
                        <p className="text-[11px] text-white/30 mt-0.5">حماية إضافية عند تسجيل الدخول</p>
                      </div>
                      <Toggle 
                        checked={security.twoFactor}
                        onChange={() => setSecurity({...security, twoFactor: !security.twoFactor})}
                      />
                    </div>
                    <div className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                      <div className="text-right">
                        <p className="font-bold text-sm">تنبيهات تسجيل الدخول</p>
                        <p className="text-[11px] text-white/30 mt-0.5">إشعار بريدي عند كل دخول جديد</p>
                      </div>
                      <Toggle 
                        checked={security.loginAlert}
                        onChange={() => setSecurity({...security, loginAlert: !security.loginAlert})}
                      />
                    </div>

                    {/* Session Info */}
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                      <p className="font-bold text-sm flex items-center gap-2">
                        <User size={16} className="text-secondary" />
                        جلسة تسجيل الدخول الحالية
                      </p>
                      <div className="flex flex-col gap-2 text-xs text-white/40">
                        <span>· المتصفح: Chrome / Windows 11</span>
                        <span>· آخر دخول: اليوم - {new Date().toLocaleTimeString('ar')}</span>
                        <span>· عنوان IP: 192.168.x.x</span>
                      </div>
                      <button
                        onClick={() => showToast('تم تسجيل خروج جميع الجلسات الأخرى', 'success')}
                        className="text-xs text-red-400 hover:text-red-300 font-bold transition-colors"
                      >
                        إنهاء جميع الجلسات الأخرى
                      </button>
                    </div>
                  </div>
                </Section>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
