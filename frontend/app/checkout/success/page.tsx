"use client";

import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Upload, 
  Copy, 
  ExternalLink, 
  Smartphone, 
  ShieldCheck,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

import { useSearchParams } from 'next/navigation';
import { useCheckout } from '@/hooks/useCheckout';

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order') || "LDR-20260608-X8Y2";
  const orderTotal = searchParams.get('total') || "0.00";
  const paymentMethod = searchParams.get('method') || "COD";
  const orderId = searchParams.get('id'); // Assuming we pass ID too
  
  const { uploadReceipt, loading, error } = useCheckout();
  const [isUploaded, setIsUploaded] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !orderId) return;

    setUploadError(null);
    const result = await uploadReceipt(orderId, file);
    
    if (result.status === 'success') {
        setIsUploaded(true);
    } else {
        setUploadError(result.message || 'Upload failed');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-12 px-6">
      <div className="max-w-3xl mx-auto text-center">
        {/* Success Header */}
        <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-12"
        >
            <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mx-auto mb-6 border border-emerald-500/20 shadow-[0_0_40px_rgba(16,185,129,0.1)]">
                <CheckCircle2 size={48} className="animate-pulse" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-4 text-white">Order Received</h1>
            <p className="text-white/40 text-lg">Thank you for choosing <span className="text-secondary font-bold">LADOR Luxury</span>.</p>
        </motion.div>

        {/* Order Card */}
        <div className="bg-luxury-black border border-white/5 rounded-[40px] p-10 mb-8 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/5 blur-[80px] rounded-full translate-x-24 -translate-y-24" />
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 relative z-10 text-white">
                <div className="text-left">
                    <span className="text-[10px] text-white/20 uppercase font-black tracking-widest">Order Reference</span>
                    <h3 className="text-2xl font-black text-white tracking-widest flex items-center gap-3">
                        {orderNumber}
                        <button className="text-white/20 hover:text-white transition-colors"><Copy size={16} /></button>
                    </h3>
                </div>
                <div className="text-right">
                    <span className="text-[10px] text-white/20 uppercase font-black tracking-widest">Order Total</span>
                    <h3 className="text-2xl font-bold text-secondary">${orderTotal}</h3>
                </div>
            </div>

            {/* Receipt Upload Section (Hidden for COD) */}
            {paymentMethod !== 'COD' && (
                <div className="pt-8 border-t border-white/10 relative z-10">
                    {!isUploaded ? (
                        <div className={`bg-white/5 border border-dashed ${uploadError ? 'border-red-500/50' : 'border-white/10'} rounded-3xl p-8 text-center space-y-4`}>
                            <div className="w-16 h-16 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary mx-auto">
                                <Upload size={32} />
                            </div>
                            <div>
                                <h4 className="font-bold text-lg text-white">Upload Payment Receipt</h4>
                                <p className="text-xs text-white/40">Required for {paymentMethod} Verification</p>
                            </div>
                            
                            {uploadError && <p className="text-xs text-red-500 font-bold">{uploadError}</p>}

                            <div className="pt-4">
                                <input type="file" id="file-upload" className="hidden" onChange={handleFileUpload} disabled={loading} />
                                <label 
                                    htmlFor="file-upload"
                                    className={`inline-flex items-center gap-2 bg-white text-black font-black uppercase tracking-widest px-8 py-4 rounded-xl cursor-pointer hover:bg-secondary transition-all shadow-xl shadow-white/5 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {loading ? 'Securing Link...' : 'Select Receipt'}
                                    <ArrowRight size={18} />
                                </label>
                            </div>
                        </div>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-8 text-center space-y-3"
                        >
                            <div className="w-12 h-12 rounded-full bg-emerald-500 text-black flex items-center justify-center mx-auto">
                                <CheckCircle2 size={24} />
                            </div>
                            <h4 className="font-bold text-white uppercase tracking-widest">Receipt Verified</h4>
                            <p className="text-xs text-white/60">Our team will review your payment within 24 hours.</p>
                        </motion.div>
                    )}
                </div>
            )}

            {/* Payment Details */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-2 mb-3">
                        <Smartphone size={16} className="text-secondary" />
                        <span className="text-[10px] text-white/20 uppercase font-black">Jeeb Wallet</span>
                    </div>
                    <p className="text-xs font-bold font-mono">777-123-456</p>
                    <p className="text-[10px] text-white/40 mt-1">LADOR Official Account</p>
                </div>
                <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-2 mb-3">
                        <Smartphone size={16} className="text-secondary" />
                        <span className="text-[10px] text-white/20 uppercase font-black">Kuraimi Bank</span>
                    </div>
                    <p className="text-xs font-bold font-mono">12345678</p>
                    <p className="text-[10px] text-white/40 mt-1">LADOR Official Account</p>
                </div>
            </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <Link 
                href="/account/orders"
                className="w-full md:w-auto px-8 py-4 rounded-2xl border border-white/10 font-bold hover:bg-white/5 transition-all"
            >
                View My Orders
            </Link>
            <Link 
                href="/"
                className="w-full md:w-auto px-8 py-4 rounded-2xl bg-secondary text-luxury-black font-black uppercase tracking-widest shadow-lg shadow-secondary/10 flex items-center justify-center gap-2"
            >
                Back to Boutique
                <ChevronRight size={18} />
            </Link>
        </div>

        <div className="mt-12 flex items-center justify-center gap-4 text-[10px] text-white/20 font-bold uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> Encrypted Session</span>
            <span className="flex items-center gap-1.5"><Smartphone size={14} /> WhatsApp Support Ready</span>
        </div>
      </div>
    </div>
  );
}
