"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export const useCheckout = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const placeOrder = async (orderData: any) => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/checkout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });

            const data = await response.json();

            if (data.status === 'success') {
                // Success: Redirect to success page with order details
                router.push(`/checkout/success?order=${data.order.order_number}`);
            } else {
                setError(data.message || 'Failed to place order');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const uploadReceipt = async (orderId: string, file: File) => {
        const formData = new FormData();
        formData.append('payment_proof', file);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/order/${orderId}/payment-proof`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            const data = await response.json();
            return data;
        } catch (err) {
            console.error('Upload Error:', err);
            return { status: 'error', message: 'Upload failed' };
        }
    };

    return { placeOrder, uploadReceipt, loading, error };
};
