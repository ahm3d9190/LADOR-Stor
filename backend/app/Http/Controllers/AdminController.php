<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Review;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class AdminController extends Controller
{
    /**
     * Get Dashboard Statistics
     */
    public function getStats()
    {
        $sales = Order::whereIn('status', ['Processing', 'Shipping', 'Delivered'])->sum('total');
        $ordersCount = Order::count();
        $customersCount = User::whereHas('role', function($q) {
            $q->where('name', 'customer');
        })->count();
        $productsCount = Product::count();

        // Stock alert (less than 5 pieces)
        $lowStockProducts = Product::where('track_stock', true)
            ->where('stock_quantity', '<', 5)
            ->get();

        // Recent Orders
        $recentOrders = Order::with('user')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        // Sales graph data (last 6 months)
        $salesMonthly = Order::whereIn('status', ['Processing', 'Shipping', 'Delivered'])
            ->select(
                DB::raw('SUM(total) as total_sales'),
                DB::raw("to_char(created_at, 'YYYY-MM') as month")
            )
            ->groupBy('month')
            ->orderBy('month', 'asc')
            ->limit(6)
            ->get();

        return response()->json([
            'status' => 'success',
            'stats' => [
                'total_sales' => round($sales, 2),
                'total_orders' => $ordersCount,
                'total_customers' => $customersCount,
                'total_products' => $productsCount,
                'low_stock_count' => $lowStockProducts->count()
            ],
            'low_stock' => $lowStockProducts,
            'recent_orders' => $recentOrders,
            'sales_monthly' => $salesMonthly
        ]);
    }

    /**
     * Manage Order Status
     */
    public function updateOrderStatus(Request $request, $orderId)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:Pending,Waiting Payment,Payment Review,Processing,Shipping,Delivered,Cancelled,Refunded',
            'tracking_number' => 'nullable|string|max:255',
            'payment_status' => 'nullable|in:Unpaid,Paid,Under Review'
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $order = Order::find($orderId);
        if (!$order) {
            return response()->json(['status' => 'error', 'message' => 'Order not found.'], 404);
        }

        $oldStatus = $order->status;
        $order->status = $request->status;

        if ($request->has('tracking_number')) {
            $order->tracking_number = $request->tracking_number;
        }

        if ($request->has('payment_status')) {
            $order->payment_status = $request->payment_status;
        }

        $order->save();

        // If status changed, notify customer via WhatsApp
        if ($oldStatus !== $request->status) {
            $this->sendWhatsAppStatusUpdate($order);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Order status updated successfully.',
            'order' => $order
        ]);
    }

    /**
     * Review / Approve Payment transfers screenshot
     */
    public function reviewPayment(Request $request, $paymentId)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:Approved,Rejected'
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $payment = Payment::find($paymentId);
        if (!$payment) {
            return response()->json(['status' => 'error', 'message' => 'Payment record not found.'], 404);
        }

        $payment->status = $request->status;
        $payment->save();

        $order = Order::find($payment->order_id);
        if ($order) {
            if ($request->status === 'Approved') {
                $order->update([
                    'status' => 'Processing',
                    'payment_status' => 'Paid'
                ]);
            } else {
                $order->update([
                    'status' => 'Waiting Payment',
                    'payment_status' => 'Unpaid'
                ]);
            }
            // Notify customer of payment decision
            $this->sendWhatsAppStatusUpdate($order);
        }

        return response()->json([
            'status' => 'success',
            'message' => "Payment transfer status updated to {$request->status}."
        ]);
    }

    /**
     * Review / Approve reviews
     */
    public function approveReview($reviewId)
    {
        $review = Review::find($reviewId);
        if (!$review) {
            return response()->json(['status' => 'error', 'message' => 'Review not found.'], 404);
        }

        $review->update(['is_approved' => true]);

        return response()->json([
            'status' => 'success',
            'message' => 'Review approved successfully.'
        ]);
    }

    /**
     * Send order status updates on whatsapp
     */
    protected function sendWhatsAppStatusUpdate(Order $order)
    {
        $phone = $order->shippingAddress ? $order->shippingAddress->recipient_phone : '';
        if (empty($phone)) return;

        $customerName = $order->shippingAddress->recipient_name;
        
        $statusTranslations = [
            'Pending' => 'قيد الانتظار',
            'Waiting Payment' => 'في انتظار الدفع',
            'Payment Review' => 'مراجعة عملية الدفع',
            'Processing' => 'قيد التجهيز',
            'Shipping' => 'تم الشحن',
            'Delivered' => 'تم التسليم',
            'Cancelled' => 'ملغي',
            'Refunded' => 'تمت استعادة الأموال',
        ];
        
        $translatedStatus = $statusTranslations[$order->status] ?? $order->status;

        $message = "عزيزي {$customerName}،\n\n";
        $message .= "تم تحديث حالة طلبك رقم *{$order->order_number}* في متجر *LADOR Luxury Store*.\n\n";
        $message .= "الحالة الجديدة: *{$translatedStatus}*\n";

        if ($order->status === 'Shipping') {
            $message .= "طلبك في الطريق إليك الآن!\n";
            if ($order->tracking_number) {
                $message .= "رقم التتبع الخاص بك هو: *{$order->tracking_number}*\n";
            }
        } elseif ($order->status === 'Delivered') {
            $message .= "تم تسليم طلبك بنجاح. نتمنى أن تنال منتجات LADOR رضاك واستحسانك!\n";
        } elseif ($order->status === 'Processing') {
            $message .= "تم تأكيد الدفع وجاري تجهيز طلبك بعناية فائقة.\n";
        }

        $message .= "\nشكراً لتسوقك معنا.";

        $url = env('WHATSAPP_API_URL');
        $token = env('WHATSAPP_API_TOKEN');

        if (empty($url) || empty($token)) {
            \Illuminate\Support\Facades\Log::info("Mock WhatsApp Status Update Sent to {$phone}: {$message}");
            return;
        }

        try {
            $client = new \GuzzleHttp\Client();
            $client->post($url . '/messages/chat', [
                'form_params' => [
                    'token' => $token,
                    'to' => $phone,
                    'body' => $message,
                    'priority' => 10
                ]
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Failed to send WhatsApp status update. Error: " . $e->getMessage());
        }
    }
}
