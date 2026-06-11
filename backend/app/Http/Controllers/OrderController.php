<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Coupon;
use App\Models\Payment;
use App\Models\Address;
use App\Models\LoyaltyPoint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    /**
     * Checkout / Place Order
     */
    public function checkout(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'coupon_code' => 'nullable|string|exists:coupons,code',
            'recipient_name' => 'required|string|max:255',
            'recipient_phone' => 'required|string',
            'governorate' => 'required|string',
            'district' => 'required|string',
            'street_address' => 'required|string',
            'notes' => 'nullable|string',
            'payment_method' => 'required|in:COD,Jeeb,Kuraimi',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $user = $request->user();

        // 1. Create or Find Address
        $address = Address::firstOrCreate([
            'user_id' => $user->id,
            'recipient_name' => $request->recipient_name,
            'recipient_phone' => $request->recipient_phone,
            'governorate' => $request->governorate,
            'district' => $request->district,
            'street_address' => $request->street_address,
        ]);

        DB::beginTransaction();
        try {
            $subtotal = 0;
            $itemsData = [];

            // 2. Validate Inventory and Calculate Subtotal
            foreach ($request->items as $cartItem) {
                $product = Product::lockForUpdate()->find($cartItem['product_id']);
                
                if (!$product->is_active) {
                    DB::rollBack();
                    return response()->json(['status' => 'error', 'message' => "Product {$product->name_ar} is no longer available."], 400);
                }

                if ($product->track_stock && $product->stock_quantity < $cartItem['quantity']) {
                    DB::rollBack();
                    return response()->json(['status' => 'error', 'message' => "Insufficient stock for product {$product->name_ar}."], 400);
                }

                $itemPrice = $product->price;
                $itemTotal = $itemPrice * $cartItem['quantity'];
                $subtotal += $itemTotal;

                $itemsData[] = [
                    'product' => $product,
                    'quantity' => $cartItem['quantity'],
                    'price' => $itemPrice,
                    'total' => $itemTotal
                ];
            }

            // 3. Apply Coupon if applicable
            $discount = 0.00;
            if ($request->has('coupon_code') && !empty($request->coupon_code)) {
                $coupon = Coupon::where('code', $request->coupon_code)->first();
                if ($coupon && $coupon->isValidForOrder($subtotal)) {
                    $discount = $coupon->calculateDiscount($subtotal);
                    $coupon->increment('usage_count');
                }
            }

            // 4. Calculate Shipping (Custom rates for Yemen governorates can be managed in settings)
            $shippingCost = 0.00;
            $shippingRates = json_decode(\App\Models\Setting::getValue('shipping_rates', '{}'), true);
            $shippingCost = $shippingRates[$request->governorate] ?? 5.00; // default shipping fee if not set

            $total = ($subtotal - $discount) + $shippingCost;

            // 5. Determine order status based on payment method
            // COD: Pending, Jeeb/Kuraimi: Waiting Payment until receipt is uploaded
            $orderStatus = ($request->payment_method === 'COD') ? 'Pending' : 'Waiting Payment';
            $paymentStatus = 'Unpaid';

            // 6. Generate unique order number
            $orderNumber = 'LDR-' . date('Ymd') . '-' . strtoupper(Str::random(4));

            // 7. Create Order
            $order = Order::create([
                'user_id' => $user->id,
                'order_number' => $orderNumber,
                'status' => $orderStatus,
                'subtotal' => $subtotal,
                'shipping_cost' => $shippingCost,
                'discount' => $discount,
                'total' => $total,
                'payment_method' => $request->payment_method,
                'payment_status' => $paymentStatus,
                'shipping_address_id' => $address->id,
                'notes' => $request->notes,
            ]);

            // 8. Create Order Items & Decrement Inventory
            foreach ($itemsData as $data) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $data['product']->id,
                    'quantity' => $data['quantity'],
                    'price' => $data['price'],
                    'total' => $data['total'],
                ]);

                if ($data['product']->track_stock) {
                    $data['product']->decrement('stock_quantity', $data['quantity']);
                }
            }

            // 9. Award Loyalty Points (e.g. 1 point for every $10 spent)
            $pointsToAward = floor($total / 10);
            if ($pointsToAward > 0) {
                $loyalty = LoyaltyPoint::firstOrCreate(
                    ['user_id' => $user->id],
                    ['points_balance' => 0, 'tier' => 'Silver']
                );
                $loyalty->increment('points_balance', $pointsToAward);
                $loyalty->recalculateTier();
            }

            DB::commit();

            // 10. Send Event/Job to dispatch WhatsApp messages in background
            // In a queued environment we would call dispatch(new SendWhatsAppNotificationJob($order));
            $this->sendWhatsAppNotification($order);

            return response()->json([
                'status' => 'success',
                'message' => 'Order placed successfully',
                'order' => $order->load('items.product')
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error', 
                'message' => 'Failed to process checkout. Please try again.',
                'debug' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload Bank / Wallet Payment Proof Receipt
     */
    public function uploadPaymentProof(Request $request, $orderId)
    {
        $validator = Validator::make($request->all(), [
            'payment_proof' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120', // max 5MB
            'transaction_reference' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $order = Order::where('user_id', $request->user()->id)->find($orderId);
        
        if (!$order) {
            return response()->json(['status' => 'error', 'message' => 'Order not found.'], 404);
        }

        if ($order->payment_method === 'COD') {
            return response()->json(['status' => 'error', 'message' => 'Payment proof is not required for Cash on Delivery.'], 400);
        }

        // Upload Screenshot to R2 / S3 or Local public storage
        $disk = config('filesystems.default') === 'r2' ? 'r2' : 'public';
        $path = $request->file('payment_proof')->store('receipts', $disk);
        $imageUrl = Storage::disk($disk)->url($path);

        // Record payment upload
        $payment = Payment::create([
            'order_id' => $order->id,
            'payment_method' => $order->payment_method,
            'transaction_reference' => $request->transaction_reference,
            'payment_proof_image' => $imageUrl,
            'status' => 'Pending',
        ]);

        // Update order status to Payment Review
        $order->update([
            'status' => 'Payment Review',
            'payment_status' => 'Under Review'
        ]);

        // Send whatsapp alert to admin about payment review
        $this->sendAdminWhatsAppNotification($order, 'payment_review');

        return response()->json([
            'status' => 'success',
            'message' => 'Payment receipt uploaded successfully. It is now under review.',
            'order' => $order,
            'payment' => $payment
        ]);
    }

    /**
     * Get Customer orders list
     */
    public function myOrders(Request $request)
    {
        $orders = Order::with('items.product.primaryImage')
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'orders' => $orders
        ]);
    }

    /**
     * Track an Order status
     */
    public function trackOrder($orderNumber)
    {
        $order = Order::with(['items.product.primaryImage', 'shippingAddress'])
            ->where('order_number', $orderNumber)
            ->first();

        if (!$order) {
            return response()->json(['status' => 'error', 'message' => 'Order not found.'], 404);
        }

        return response()->json([
            'status' => 'success',
            'order' => $order
        ]);
    }

    /**
     * Simulate sending Customer WhatsApp Notification
     */
    protected function sendWhatsAppNotification(Order $order)
    {
        $phone = $order->shippingAddress ? $order->shippingAddress->recipient_phone : '';
        if (empty($phone)) return;

        // Custom template in Arabic based on requirements
        $customerName = $order->shippingAddress->recipient_name;
        $orderLink = url("/track-order/{$order->order_number}");
        
        $message = "مرحباً يا {$customerName}،\n\n";
        $message .= "تم استلام طلبك بنجاح في متجر *LADOR Luxury Store*!\n";
        $message .= "رقم الطلب: *{$order->order_number}*\n";
        $message .= "إجمالي المبلغ: *{$order->total}* \n";
        $message .= "طريقة الدفع: *{$order->payment_method}*\n";
        $message .= "حالة الطلب الحالية: *{$order->status}*\n\n";

        if ($order->payment_method !== 'COD') {
            $message .= "يرجى الانتقال للرابط التالي لرفع صورة إشعار التحويل لتأكيد الطلب:\n{$orderLink}\n\n";
        } else {
            $message .= "يمكنك تتبع حالة طلبك عبر الرابط التالي:\n{$orderLink}\n\n";
        }
        $message .= "نشكرك على ثقتك بـ LADOR.";

        $this->dispatchWhatsAppAPI($phone, $message);
    }

    /**
     * Simulate sending Admin WhatsApp Notification
     */
    protected function sendAdminWhatsAppNotification(Order $order, $type = 'new_order')
    {
        $adminPhone = env('WHATSAPP_ADMIN_PHONE', '');
        if (empty($adminPhone)) return;

        $customerName = $order->shippingAddress ? $order->shippingAddress->recipient_name : 'عميل';
        $phone = $order->shippingAddress ? $order->shippingAddress->recipient_phone : '';
        $governorate = $order->shippingAddress ? $order->shippingAddress->governorate : '';
        $total = $order->total;

        $message = "⚠️ *تنبيه لوحة التحكم (LADOR Luxury Store)*:\n\n";
        
        if ($type === 'payment_review') {
            $message .= "قام العميل *{$customerName}* برفع إشعار تحويل مالي للطلب *{$order->order_number}*.\n";
            $message .= "المبلغ المطلوب: *{$total}*\n";
            $message .= "طريقة التحويل: *{$order->payment_method}*\n";
            $message .= "يرجى تسجيل الدخول إلى لوحة التحكم لمراجعة الإشعار وتأكيده.\n";
        } else {
            $message .= "تم تسجيل طلب شراء جديد برقم: *{$order->order_number}*\n";
            $message .= "العميل: *{$customerName}* ({$phone})\n";
            $message .= "المحافظة: *{$governorate}*\n";
            $message .= "القيمة الكلية للطلب: *{$total}*\n";
            $message .= "طريقة الدفع المختارة: *{$order->payment_method}*\n";
        }

        $this->dispatchWhatsAppAPI($adminPhone, $message);
    }

    /**
     * Dispatches actual WhatsApp API call (Ultramsg integration)
     */
    protected function dispatchWhatsAppAPI(string $phone, string $message)
    {
        $url = env('WHATSAPP_API_URL');
        $token = env('WHATSAPP_API_TOKEN');

        if (empty($url) || empty($token)) {
            // Log local webhook mock for local testing
            \Illuminate\Support\Facades\Log::info("Mock WhatsApp Message Sent to {$phone}: {$message}");
            return;
        }

        // Trigger Ultramsg API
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
            \Illuminate\Support\Facades\Log::error("Failed to send WhatsApp message to {$phone}. Error: " . $e->getMessage());
        }
    }
}
