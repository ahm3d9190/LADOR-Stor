import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(name_en)')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  return NextResponse.json({ status: 'success', products: data });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { data, error } = await supabase
      .from('products')
      .insert([body])
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ status: 'success', product: data });
  } catch (error: any) {
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
