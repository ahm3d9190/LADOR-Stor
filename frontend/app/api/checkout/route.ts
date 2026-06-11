import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // Note: For real apps, use Service Role Key for server-side
);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { items, customer, paymentMethod, total } = body;

    const orderNumber = `LDR-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // 1. Create Order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert([
        {
          order_number: orderNumber,
          total: total,
          subtotal: total,
          payment_method: paymentMethod,
          status: 'Pending',
          payment_status: 'Unpaid',
          notes: `Customer: ${customer.name}, Phone: ${customer.phone}`,
        }
      ])
      .select()
      .single();

    if (orderError) throw orderError;

    // 2. Create Order Items
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: item.id,
      quantity: item.quantity,
      price: item.price,
      total: item.price * item.quantity
    }));

    const { error: itemsError } = await supabaseAdmin
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    // 3. WhatsApp Notification (Optional - logic remains same as Laravel)
    const whatsappUrl = process.env.WHATSAPP_API_URL;
    const whatsappToken = process.env.WHATSAPP_API_TOKEN;

    if (whatsappUrl && whatsappToken) {
        const message = `طلب جديد من لادور! 🛍️\nرقم الطلب: ${orderNumber}\nالإجمالي: ${total}$\nالعميل: ${customer.name}`;
        await fetch(`${whatsappUrl}/messages/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                token: whatsappToken,
                to: process.env.WHATSAPP_ADMIN_PHONE || customer.phone,
                body: message
            })
        }).catch(err => console.error('WhatsApp Error:', err));
    }

    return NextResponse.json({ 
        status: 'success', 
        order: { 
            id: order.id, 
            order_number: orderNumber 
        } 
    });

  } catch (error: any) {
    console.error('Checkout Error:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
