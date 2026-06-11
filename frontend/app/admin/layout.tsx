'use client';

import AdminSidebar from '@/components/AdminSidebar';
import { Sparkles, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const handleLogout = () => {
    // Clear cookie (overwrite with expired)
    document.cookie = 'lador_admin_token=; path=/; max-age=0';
    localStorage.removeItem('lador_token');
    router.push('/admin-login');
  };

  return (
    <div className="flex min-h-screen bg-black text-white font-montserrat">
      <AdminSidebar />
      
      <main className="flex-1 flex flex-col bg-luxury-black/30">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-luxury-black/50 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-secondary animate-pulse" />
            <span className="text-white/60 text-xs font-medium uppercase tracking-widest">مركز التحكم</span>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex flex-col text-right">
              <span className="text-sm font-semibold text-white">مدير النظام</span>
              <span className="text-[10px] text-secondary/70 uppercase tracking-tighter">سوبر أدمن</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-amber-600 border border-white/20 flex items-center justify-center font-bold text-black shadow-lg shadow-secondary/10">
              A
            </div>
            <button
              onClick={handleLogout}
              title="خروج"
              className="flex items-center gap-2 text-white/30 hover:text-red-400 transition-colors text-xs uppercase tracking-widest font-bold"
            >
              <LogOut size={16} />
              <span className="hidden sm:block">خروج</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {children}
        </div>
      </main>
    </div>
  );
}
