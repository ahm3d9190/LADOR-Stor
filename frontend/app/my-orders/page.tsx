'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Package, ChevronLeft, Clock, Truck, CheckCircle2,
  XCircle, CreditCard, ShoppingBag, ArrowRight, Eye
} from 'lucide-react';

const STATUS_COLOR: Record<string, string> = {
  Pending:           'text-amber-400  bg-amber-400/10',
  'Waiting Payment':  'text-blue-400   bg-blue-400/10',
  'Payment Review':   'text-purple-400 bg-purple-400/10',
  Processing:        'text-indigo-400 bg-indigo-400/10',
  Shipping:          'text-cyan-400   bg-cyan-400/10',
  Delivered:         'text-emerald-400 bg-emerald-400/10',
  Cancelled:         'text-red-400    bg-red-400/10',
};

const STATUS_ICON: Record<string, React.ElementType> = {
  Pending:           Clock,
  'Waiting Payment':  CreditCard,
  'Payment Review':   CreditCard,
  Processing:        Package,
  Shipping:          Truck,
  Delivered:         CheckCircle2,
  Cancelled:         XCircle,
};

const MOCK_ORDERS = [
  {
    id: 1,
    order_number: 'LDR-20260608-X8Y2',
    status: 'Processing',
    total: '245.00',
    payment_method: 'Jeeb',
    created_at: '2026-06-08T14:30:00Z',
    items: [
      { name_en: 'Black Phantom Watch', quantity: 1, price: '199.00' },
      { name_en: 'Gold Chain Bracelet', quantity: 2, price:  '23.00' },
    ],
  },
  {
    id: 2,
    order_number: 'LDR-20260601-R2T9',
    status: 'Delivered',
    total: '399.00',
    payment_method: 'COD',
    created_at: '2026-06-01T10:00:00Z',
    items: [
      { name_en: 'Royal Gold Edition Watch', quantity: 1, price: '399.00' },
    ],
  },
];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<typeof MOCK_ORDERS>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('lador_token');
        if (!token) throw new Error('Not authenticated');

        const res  = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (data.status === 'success') {
          setOrders(data.orders);
        } else {
          throw new Error('Failed');
        }
      } catch {
        setOrders(MOCK_ORDERS); // Fallback to demo data
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="pt-20 pb-10 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.06)_0%,_transparent_60%)]" />
        <div className="max-w-3xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-white/30 hover:text-white text-xs uppercase tracking-widest mb-8 transition-colors group">
            <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            Back to Store
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-black tracking-tight text-white mb-1">My Orders</h1>
              <p className="text-white/30 text-sm">{orders.length} order{orders.length !== 1 ? 's' : ''} in your history</p>
            </div>
            <ShoppingBag size={36} className="text-secondary opacity-30" />
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="max-w-3xl mx-auto px-6 pb-24 space-y-5">
        {loading ? (
          [1, 2].map(i => (
            <div key={i} className="h-48 rounded-[28px] bg-white/[0.03] border border-white/5 animate-pulse" />
          ))
        ) : orders.length === 0 ? (
          <div className="text-center py-24">
            <Package size={48} className="text-white/10 mx-auto mb-4" />
            <p className="text-white/30">No orders yet. Time to explore the collection.</p>
            <Link href="/" className="inline-flex items-center gap-2 mt-6 bg-secondary text-black font-black uppercase tracking-widest px-8 py-4 rounded-2xl hover:bg-amber-400 transition-all text-sm">
              Shop Now <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          orders.map((order, i) => {
            const Icon = STATUS_ICON[order.status] ?? Package;
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-white/[0.03] border border-white/8 rounded-[28px] p-6 hover:border-white/15 transition-all group"
              >
                {/* Top Row */}
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold mb-1">Order</p>
                    <h3 className="text-base font-black text-white font-mono tracking-wider">{order.order_number}</h3>
                    <p className="text-xs text-white/30 mt-0.5">
                      {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${STATUS_COLOR[order.status] ?? 'text-white/40 bg-white/5'}`}>
                      <Icon size={11} /> {order.status}
                    </span>
                    <p className="text-secondary text-xl font-bold">${order.total}</p>
                  </div>
                </div>

                {/* Items Preview */}
                <div className="space-y-2 mb-5">
                  {order.items.slice(0, 2).map((item, j) => (
                    <div key={j} className="flex items-center justify-between text-sm text-white/50">
                      <span className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary/50 flex-shrink-0" />
                        {item.name_en}
                        <span className="text-white/30">×{item.quantity}</span>
                      </span>
                      <span className="text-white/70">${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  {order.items.length > 2 && (
                    <p className="text-xs text-white/25 pl-3">+{order.items.length - 2} more items</p>
                  )}
                </div>

                {/* Bottom Row */}
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <span className="text-xs text-white/30 flex items-center gap-2">
                    <CreditCard size={12} /> {order.payment_method}
                  </span>
                  <Link
                    href={`/track-order?ref=${order.order_number}`}
                    className="flex items-center gap-2 text-xs text-secondary font-bold uppercase tracking-widest hover:gap-3 transition-all"
                  >
                    <Eye size={14} /> Track Order <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
