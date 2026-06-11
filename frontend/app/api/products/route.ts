import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(name_ar, name_en)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    // القائمة الموسعة للمنتجات التجريبية (8 منتجات فاخرة)
    const defaultProducts = [
      {
        id: '1',
        name_ar: 'ساعة لادور كلاسيك - ذهبي الملكي',
        name_en: 'Lador Classic - Royal Gold',
        slug: 'lador-classic-gold',
        price: 350,
        category: { name_ar: 'ساعات', name_en: 'Watches' },
        primary_image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800'
      },
      {
        id: '2',
        name_ar: 'ساعة إميرالد رويال - إصدار محدود',
        name_en: 'Emerald Royal Limited Edition',
        slug: 'emerald-royal',
        price: 550,
        category: { name_ar: 'ساعات', name_en: 'Watches' },
        primary_image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800'
      },
      {
        id: '3',
        name_ar: 'خاتم الألماس الخالص - عيار 18',
        name_en: 'Pure Diamond Ring - 18k',
        slug: 'diamond-ring',
        price: 1200,
        category: { name_ar: 'إكسسوارات', name_en: 'Accessories' },
        primary_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800'
      },
      {
        id: '4',
        name_ar: 'ساعة أوشين دايف - رياضية فخمة',
        name_en: 'Ocean Dive - Luxury Sport',
        slug: 'ocean-dive',
        price: 280,
        category: { name_ar: 'ساعات', name_en: 'Watches' },
        primary_image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800'
      },
      {
        id: '5',
        name_ar: 'ساعة لادور "سكاي لاين" فضية',
        name_en: 'Lador Skyline Silver',
        slug: 'lador-skyline',
        price: 420,
        category: { name_ar: 'ساعات', name_en: 'Watches' },
        primary_image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800'
      },
      {
        id: '6',
        name_ar: 'قلادة "فينيكس" من الذهب الوردي',
        name_en: 'Phoenix Rose Gold Necklace',
        slug: 'phoenix-necklace',
        price: 850,
        category: { name_ar: 'إكسسوارات', name_en: 'Accessories' },
        primary_image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=800'
      },
      {
        id: '7',
        name_ar: 'ساعة "دارك نايت" إصدار أسود',
        name_en: 'Dark Knight Black Edition',
        slug: 'dark-knight',
        price: 490,
        category: { name_ar: 'ساعات', name_en: 'Watches' },
        primary_image: 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=800'
      },
      {
        id: '8',
        name_ar: 'سوار "مانترا" المرصع بالياقوت',
        name_en: 'Mantra Sapphire Bracelet',
        slug: 'mantra-bracelet',
        price: 950,
        category: { name_ar: 'إكسسوارات', name_en: 'Accessories' },
        primary_image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800'
      }
    ];

    const products = data && data.length > 0 
      ? data.map((p: any) => ({
          ...p,
          primary_image: p.image_path || 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800'
        }))
      : defaultProducts;

    return NextResponse.json({ status: 'success', products });
  } catch (error: any) {
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
