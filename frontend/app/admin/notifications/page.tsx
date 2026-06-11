'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCheck, X, User, Lock, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Notification {
  id: string;
  created_at: string;
  type: string;
  message: string;
  metadata: any;
  is_read: boolean;
}

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });
    setNotifications(data || []);
    setLoading(false);
  };

  const markAllRead = async () => {
    await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const deleteNotification = async (id: string) => {
    await supabase.from('notifications').delete().eq('id', id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const typeIcons: Record<string, React.ReactNode> = {
    forgot_password: <Lock size={16} className="text-orange-400" />,
    new_order: <Bell size={16} className="text-blue-400" />,
    new_user: <User size={16} className="text-green-400" />,
  };

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">الإشعارات</h1>
          <p className="text-white/40 text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} إشعار غير مقروء` : 'كل الإشعارات مقروءة'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary/10 border border-secondary/20 text-secondary text-sm font-bold hover:bg-secondary/20 transition-all"
          >
            <CheckCheck size={16} />
            تحديد الكل كمقروء
          </button>
        )}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-10 h-10 border-2 border-secondary/30 border-t-secondary rounded-full animate-spin" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-24 text-white/20">
          <Bell size={60} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg font-bold">لا توجد إشعارات</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence>
            {notifications.map((notif) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={`flex items-start gap-4 p-5 rounded-2xl border transition-all ${
                  notif.is_read
                    ? 'bg-white/[0.02] border-white/5 opacity-60'
                    : 'bg-white/[0.04] border-white/10'
                }`}
              >
                {/* Icon */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  notif.type === 'forgot_password' ? 'bg-orange-400/10' : 'bg-blue-400/10'
                }`}>
                  {typeIcons[notif.type] || <Bell size={16} className="text-white/40" />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-relaxed ${notif.is_read ? 'text-white/40' : 'text-white'}`}>
                    {notif.message}
                  </p>
                  {notif.metadata?.email && (
                    <p className="text-xs text-secondary mt-1 font-mono" dir="ltr">{notif.metadata.email}</p>
                  )}
                  <p className="text-[10px] text-white/20 mt-2 flex items-center gap-1">
                    <Clock size={10} />
                    {new Date(notif.created_at).toLocaleString('ar-YE')}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {!notif.is_read && (
                    <button
                      onClick={() => markRead(notif.id)}
                      className="p-2 rounded-xl hover:bg-white/5 text-white/30 hover:text-secondary transition-all"
                      title="تحديد كمقروء"
                    >
                      <CheckCheck size={14} />
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(notif.id)}
                    className="p-2 rounded-xl hover:bg-red-500/10 text-white/20 hover:text-red-400 transition-all"
                    title="حذف"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Unread Indicator */}
                {!notif.is_read && (
                  <div className="w-2 h-2 rounded-full bg-secondary absolute left-5 top-1/2 -translate-y-1/2" />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
