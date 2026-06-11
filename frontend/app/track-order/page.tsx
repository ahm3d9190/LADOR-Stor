'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Search, Package, Truck, CheckCircle2, Clock, XCircle,
  ArrowRight, MapPin, Phone, Copy, ChevronLeft, CreditCard,
  RefreshCw, ShieldCheck
} from 'lucide-react';

// ─── Status Config ───────────────────────────────────────────────
const STATUS_STEPS = [
  { key: 'Pending',         label: 'Order Received',   labelAr: 'تم استلام الطلب',   icon: Clock },
  { key: 'Processing',      label: 'Being Prepared',   labelAr: 'جاري التجهيز',       icon: Package },
  { key: 'Shipping',        label: 'Out for Delivery',  labelAr: 'في الطريق إليك',    icon: Truck },
  { key: 'Delivered',       label: 'Delivered',         labelAr: 'تم التسليم',         icon: CheckCircle2 },
];

const STATUS_COLOR: Record<string, string> = {
  Pending:         'text-amber-400  border-amber-400/30  bg-amber-400/10',
  'Waiting Payment': 'text-blue-400   border-blue-400/30   bg-blue-400/10',
  'Payment Review':  'text-purple-400 border-purple-400/30 bg-purple-400/10',
  Processing:      'text-indigo-400 border-indigo-400/30 bg-indigo-400/10',
  Shipping:        'text-cyan-400   border-cyan-400/30   bg-cyan-400/10',
  Delivered:       'text-emerald-400 border-emerald-400/30 bg-emerald-400/10',
  Cancelled:       'text-red-400    border-red-400/30    bg-red-400/10',
};

const MOCK_ORDER = {
  order_number: 'LDR-20260608-X8Y2',
  status: 'Processing',
  payment_method: 'Jeeb',
  payment_status: 'Paid',
  total: '245.00',
  created_at: '2026-06-08T14:30:00Z',
  shipping_address: {
    recipient_name: 'Ahmed Al-Yemeni',
    recipient_phone: '+9671234567',
    governorate: 'Sana\'a',
    district: 'Hadda',
    street_address: 'Street 12, Building 4',
  },
  items: [
    { name_en: 'Black Phantom Watch', name_ar: 'ساعة بلاك فانتوم', quantity: 1, price: '199.00' },
    { name_en: 'Gold Chain Bracelet', name_ar: 'سوار سلسلة ذهبي',  quantity: 2, price:  '23.00' },
  ],
};

function getStepIndex(status: string): number {
  return STATUS_STEPS.findIndex(s => s.key === status);
}

export default function TrackOrderPage() {
  const [query, setQuery]     = useState('');
  const [order, setOrder]     = useState<typeof MOCK_ORDER | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setNotFound(false);
    setOrder(null);

    try {
      const res  = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/track/${query.trim()}`);
      const data = await res.json();

      if (data.status === 'success') {
        setOrder(data.order);
      } else {
        // Demo: if order number matches mock, show it
        if (query.toUpperCase() === MOCK_ORDER.order_number) {
          setOrder(MOCK_ORDER as any);
        } else {
          setNotFound(true);
        }
      }
    } catch {
      if (query.toUpperCase() === MOCK_ORDER.order_number) {
        setOrder(MOCK_ORDER as any);
      } else {
        setNotFound(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const activeStep = order ? getStepIndex(order.status) : -1;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="pt-20 pb-10 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.07)_0%,_transparent_70%)]" />
        <Link href="/" className="inline-flex items-center gap-2 text-white/30 hover:text-white text-xs uppercase tracking-widest mb-8 transition-colors group">
          <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
          Back to Store
        </Link>
        <h1 className="text-4xl font-black tracking-tight text-white mb-2">Track Your Order</h1>
        <p className="text-white/30 text-sm">Enter your order number to see live status</p>
      </div>

      {/* Search Bar */}
      <div className="max-w-2xl mx-auto px-6 mb-12">
        <div className="relative flex gap-3">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="LDR-20260608-XXXX"
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-5 text-white placeholder:text-white/20 focus:outline-none focus:border-secondary/60 transition-all font-mono tracking-widest text-sm"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading}
            className="bg-secondary text-black font-black uppercase tracking-widest px-8 rounded-2xl hover:bg-amber-400 transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
          >
            {loading ? <RefreshCw size={18} className="animate-spin" /> : 'Track'}
          </button>
        </div>

        {notFound && (
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-center text-sm text-red-400 font-medium"
          >
            Order not found. Please check the reference number and try again.
          </motion.p>
        )}
      </div>

      {/* Order Details */}
      <AnimatePresence>
        {order && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto px-6 pb-20 space-y-6"
          >
            {/* Order Header Card */}
            <div className="bg-white/[0.03] border border-white/8 rounded-[32px] p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-72 h-72 bg-secondary/5 blur-[100px] rounded-full translate-x-24 -translate-y-24" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold mb-1">Order Reference</p>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-black tracking-widest text-white font-mono">{order.order_number}</h2>
                    <button
                      onClick={() => navigator.clipboard.writeText(order.order_number)}
                      className="text-white/20 hover:text-secondary transition-colors"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                  <p className="text-xs text-white/30 mt-1">{new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-black uppercase tracking-widest ${STATUS_COLOR[order.status] ?? 'text-white/50 border-white/10 bg-white/5'}`}>
                    {order.status}
                  </span>
                  <p className="text-secondary text-2xl font-bold mt-2">${order.total}</p>
                </div>
              </div>
            </div>

            {/* Progress Timeline */}
            {!['Cancelled', 'Refunded', 'Waiting Payment', 'Payment Review'].includes(order.status) && (
              <div className="bg-white/[0.03] border border-white/8 rounded-[32px] p-8">
                <h3 className="text-xs font-black uppercase tracking-widest text-white/40 mb-8">Delivery Progress</h3>
                <div className="relative">
                  {/* Connector line */}
                  <div className="absolute top-6 left-6 right-6 h-px bg-white/5" />
                  <div
                    className="absolute top-6 left-6 h-px bg-gradient-to-r from-secondary to-amber-400 transition-all duration-1000"
                    style={{ width: activeStep < 0 ? '0%' : `${(activeStep / (STATUS_STEPS.length - 1)) * 100}%` }}
                  />

                  <div className="relative grid grid-cols-4 gap-2">
                    {STATUS_STEPS.map((step, i) => {
                      const Icon = step.icon;
                      const done    = i < activeStep;
                      const current = i === activeStep;
                      return (
                        <div key={step.key} className="flex flex-col items-center gap-3">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                            done    ? 'bg-secondary border-secondary text-black shadow-[0_0_20px_rgba(212,175,55,0.4)]' :
                            current ? 'bg-secondary/10 border-secondary text-secondary shadow-[0_0_20px_rgba(212,175,55,0.15)]' :
                            'bg-white/5 border-white/10 text-white/20'
                          }`}>
                            {done ? <CheckCircle2 size={22} /> : <Icon size={22} />}
                          </div>
                          <div className="text-center">
                            <p className={`text-[10px] font-bold uppercase tracking-widest ${current ? 'text-secondary' : done ? 'text-white/60' : 'text-white/20'}`}>
                              {step.label}
                            </p>
                            <p className={`text-[9px] mt-0.5 ${current ? 'text-secondary/60' : 'text-white/15'}`}>
                              {step.labelAr}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Payment + Shipping Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Payment */}
              <div className="bg-white/[0.03] border border-white/8 rounded-[24px] p-6 space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/30 flex items-center gap-2">
                  <CreditCard size={12} /> Payment
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-white/40">Method</span>
                    <span className="text-white font-bold">{order.payment_method}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/40">Status</span>
                    <span className={`font-bold ${order.payment_status === 'Paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {order.payment_status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/40">Total</span>
                    <span className="text-secondary font-bold">${order.total}</span>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white/[0.03] border border-white/8 rounded-[24px] p-6 space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/30 flex items-center gap-2">
                  <MapPin size={12} /> Shipping To
                </p>
                <div className="space-y-1 text-sm">
                  <p className="text-white font-bold">{order.shipping_address?.recipient_name}</p>
                  <p className="text-white/50">{order.shipping_address?.governorate}, {order.shipping_address?.district}</p>
                  <p className="text-white/40 text-xs">{order.shipping_address?.street_address}</p>
                  <p className="text-white/40 text-xs flex items-center gap-1 mt-1">
                    <Phone size={10} /> {order.shipping_address?.recipient_phone}
                  </p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white/[0.03] border border-white/8 rounded-[32px] p-8">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-6">Items Ordered</h3>
              <div className="space-y-4">
                {order.items?.map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                        <Package size={16} className="text-secondary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{item.name_en}</p>
                        <p className="text-xs text-white/30">{item.name_ar} · Qty {item.quantity}</p>
                      </div>
                    </div>
                    <p className="text-secondary font-bold">${(parseFloat(item.price) * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Trust Badges */}
            <div className="text-center pt-4 space-y-2">
              <ShieldCheck size={24} className="text-secondary mx-auto" />
              <p className="text-xs text-white/30">Protected by LADOR Order Guarantee. Need help? Contact our concierge.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
