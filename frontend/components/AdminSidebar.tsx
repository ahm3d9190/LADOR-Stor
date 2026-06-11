"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut, 
  Package, 
  Image as ImageIcon,
  MessageSquare,
  Gift,
  Bell
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';

const menuItems = [
  { name: 'لوحة التحكم', icon: LayoutDashboard, href: '/admin' },
  { name: 'المنتجات', icon: ShoppingBag, href: '/admin/products' },
  { name: 'الطلبات', icon: Package, href: '/admin/orders' },
  { name: 'العملاء', icon: Users, href: '/admin/customers' },
  { name: 'المخزون', icon: BarChart3, href: '/admin/inventory' },
  { name: 'الإشعارات', icon: Bell, href: '/admin/notifications' },
  { name: 'إدارة المحتوى', icon: ImageIcon, href: '/admin/cms' },
  { name: 'الكوبونات', icon: Gift, href: '/admin/coupons' },
  { name: 'التقييمات', icon: MessageSquare, href: '/admin/reviews' },
  { name: 'الإعدادات', icon: Settings, href: '/admin/settings' },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <aside className="w-64 bg-luxury-black border-r border-white/5 flex flex-col h-screen sticky top-0" dir="rtl">
      <div className="p-8 border-b border-white/5 text-right">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-secondary-light to-secondary bg-clip-text text-transparent tracking-widest uppercase">
          LADOR CMS
        </h1>
        <p className="text-white/40 text-[10px] mt-1 uppercase tracking-tighter">مركز التحكم</p>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group",
                isActive 
                  ? "bg-secondary/10 text-secondary border border-secondary/20 shadow-[0_0_20px_rgba(212,175,55,0.1)]" 
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={20} className={cn(
                "transition-transform duration-300 group-hover:scale-110",
                isActive ? "text-secondary" : "text-white/40"
              )} />
              <span className="font-medium text-sm">{item.name}</span>
              {isActive && (
                <div className="mr-auto w-1.5 h-1.5 rounded-full bg-secondary shadow-[0_0_100px_#D4AF37]" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <button onClick={handleLogout} className="flex items-center gap-4 px-4 py-3 w-full text-red-400 hover:bg-red-400/5 rounded-xl transition-colors">
          <LogOut size={20} />
          <span className="font-medium text-sm">تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
}
