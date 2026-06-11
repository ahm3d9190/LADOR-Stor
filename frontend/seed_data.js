const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Simple env parser
const envFile = fs.readFileSync('./.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length === 2) {
    env[parts[0].trim()] = parts[1].trim();
  }
});

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function seedData() {
  console.log('🚀 Starting Data Migration to Supabase...');

  try {
    // 1. Insert Categories
    const { data: catData, error: catError } = await supabase.from('categories').upsert([
      { name_ar: 'ساعات رجالية', name_en: "Men's Watches", slug: 'mens-watches' },
      { name_ar: 'ساعات نسائية', name_en: "Women's Watches", slug: 'womens-watches' },
      { name_ar: 'إكسسوارات فاخرة', name_en: 'Luxury Accessories', slug: 'luxury-collection' }
    ]).select();

    if (catError) throw catError;
    console.log('✅ Categories Migrated.');

    // 2. Insert Brands
    const { data: brandData, error: brandError } = await supabase.from('brands').upsert([
      { name: 'Lador Original', slug: 'lador' },
      { name: 'Rolex', slug: 'rolex' },
      { name: 'Cartier', slug: 'cartier' }
    ]).select();

    if (brandError) throw brandError;
    console.log('✅ Brands Migrated.');

    // 3. Insert Products
    const products = [
      {
        name_ar: 'ساعة لادور كلاسيك - ذهب ملكي',
        name_en: 'Lador Classic - Royal Gold',
        slug: 'lador-classic-gold',
        price: 350000,
        description_ar: 'ساعة رجالية كلاسيكية مطلية بذهب عيار 24 مع زجاج ياقوتي مقاوم للخدش.',
        description_en: 'Classic men watch with 24k gold plating and scratch-resistant sapphire glass.',
        primary_image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800',
        category_id: catData.find(c => c.slug === 'mens-watches').id,
        brand_id: brandData.find(b => b.slug === 'lador').id,
        stock_quantity: 10
      },
      {
        name_ar: 'ساعة إميرالد رويال - ميناء أخضر',
        name_en: 'Emerald Royal - Green Dial',
        slug: 'emerald-royal-green',
        price: 550000,
        description_ar: 'إصدار خاص بميناء أخضر زمردي فاخر وسوار ذهبي مصقول.',
        description_en: 'Special edition with emerald green dial and polished gold strap.',
        primary_image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800',
        category_id: catData.find(c => c.slug === 'mens-watches').id,
        brand_id: brandData.find(b => b.slug === 'rolex').id,
        stock_quantity: 5
      },
      {
        name_ar: 'ساعة أوشين "أحمر عميق" - رياضية',
        name_en: 'Ocean Deep Red - Sport',
        slug: 'ocean-deep-red',
        price: 420000,
        description_ar: 'ساعة غوص رياضية متينة تتحمل الضغط العالي بتصميم أحمر جذاب.',
        description_en: 'Durable sport diving watch with high pressure resistance and attractive red design.',
        primary_image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800',
        category_id: catData.find(c => c.slug === 'mens-watches').id,
        brand_id: brandData.find(b => b.slug === 'lador').id,
        stock_quantity: 8
      },
      {
        name_ar: 'سوار لادور رويال - ذهب وفضة',
        name_en: 'Lador Royal Bracelet - Gold & Silver',
        slug: 'lador-royal-bracelet',
        price: 120000,
        description_ar: 'سوار فاخر يجمع بين الذهب الأبيض والأصفر بتصميم ملكي فريد.',
        description_en: 'Luxury bracelet combining white and yellow gold with a unique royal design.',
        primary_image: 'https://images.unsplash.com/photo-1515562141207-7a88bb7ce338?w=800',
        category_id: catData.find(c => c.slug === 'luxury-collection').id,
        brand_id: brandData.find(b => b.slug === 'lador').id,
        stock_quantity: 20
      },
      {
        name_ar: 'ساعة لادور ميديوم - فضي لامع',
        name_en: 'Lador Medium - Shining Silver',
        slug: 'lador-shining-silver',
        price: 280000,
        description_ar: 'ساعة عصرية تناسب الرجال والنساء بتصميم فضي بسيط وأنيق.',
        description_en: 'Modern watch for men and women with a simple and elegant silver design.',
        primary_image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800',
        category_id: catData.find(c => c.slug === 'mens-watches').id,
        brand_id: brandData.find(b => b.slug === 'lador').id,
        stock_quantity: 15
      },
      {
        name_ar: 'ساعة كارتييه "تريبل كراون" - بلاتين',
        name_en: 'Cartier Triple Crown - Platinum',
        slug: 'cartier-triple-crown',
        price: 1850000,
        description_ar: 'تحفة فنية من البلاتين الخالص مرصعة بالألماس عند أرقام الساعة.',
        description_en: 'Masterpiece made of pure platinum with diamond markers.',
        primary_image: 'https://images.unsplash.com/photo-1509112756314-34a0badb29d4?w=800',
        category_id: catData.find(c => c.slug === 'womens-watches').id,
        brand_id: brandData.find(b => b.slug === 'cartier').id,
        stock_quantity: 2
      },
      {
        name_ar: 'سلسلة لادور الذهبية - عيار 18',
        name_en: 'Lador Gold Chain - 18K',
        slug: 'lador-gold-chain',
        price: 95000,
        description_ar: 'سلسلة ناعمة من الذهب عيار 18 تناسب الإطلالات اليومية الفاخرة.',
        description_en: 'Delicate 18K gold chain suitable for luxury daily wear.',
        primary_image: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800',
        category_id: catData.find(c => c.slug === 'luxury-collection').id,
        brand_id: brandData.find(b => b.slug === 'lador').id,
        stock_quantity: 30
      },
      {
        name_ar: 'ساعة لادور نايت - سيراميك أسود',
        name_en: 'Lador Night - Black Ceramic',
        slug: 'lador-night-black',
        price: 490000,
        description_ar: 'ساعة غامضة وفخمة مصنوعة بالكامل من السيراميك الأسود المقاوم للخدش.',
        description_en: 'Mysterious and luxury watch made entirely of scratch-resistant black ceramic.',
        primary_image: 'https://images.unsplash.com/photo-1517462964-21fdcec3f25b?w=800',
        category_id: catData.find(c => c.slug === 'mens-watches').id,
        brand_id: brandData.find(b => b.slug === 'lador').id,
        stock_quantity: 7
      }
    ];

    const { error: prodError } = await supabase.from('products').upsert(products);
    if (prodError) throw prodError;

    console.log('✅ 8 Luxury Products Migrated Successfully!');
    console.log('🏁 Migration Complete.');
  } catch (err) {
    console.error('❌ Migration Failed:', err);
  }
}

seedData();
