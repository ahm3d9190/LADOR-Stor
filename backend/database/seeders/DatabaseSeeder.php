<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\User;
use App\Models\Category;
use App\Models\Brand;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Setting;
use App\Models\SocialLink;
use App\Models\Banner;
use App\Models\Coupon;
use App\Models\LoyaltyPoint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Roles
        $adminRole = Role::create([
            'name' => 'admin',
            'display_name' => 'Administrator'
        ]);

        $customerRole = Role::create([
            'name' => 'customer',
            'display_name' => 'Customer'
        ]);

        // 2. Admin User
        $adminUser = User::create([
            'name' => 'Lador Admin',
            'email' => 'admin@lador.store',
            'phone' => '+967777777777',
            'password' => Hash::make('lador2026'),
            'role_id' => $adminRole->id,
            'is_active' => true
        ]);

        LoyaltyPoint::create([
            'user_id' => $adminUser->id,
            'points_balance' => 0,
            'tier' => 'Silver'
        ]);

        // 3. Settings matching Logo Colors (Emerald Green `#043226` / Gold `#D4AF37`)
        $settings = [
            // Appearance (Hex codes extracted from logo background and metallic elements)
            ['theme_primary', '#043226', 'appearance'],      // Emerald Green
            ['theme_secondary', '#D4AF37', 'appearance'],    // Royal Gold
            ['theme_background', '#0B0B0C', 'appearance'],   // Luxury Black
            ['theme_card_bg', '#131515', 'appearance'],      // Dark Slate Card
            ['theme_text_primary', '#FFFFFF', 'appearance'],
            ['theme_text_secondary', '#A0AEC0', 'appearance'],
            ['font_arabic', 'Cairo', 'appearance'],
            ['font_english', 'Poppins', 'appearance'],
            ['store_logo_url', '/logo.png', 'appearance'],
            ['store_favicon_url', '/favicon.png', 'appearance'],

            // General Info
            ['store_name_ar', 'متجر لادور الفاخر', 'general'],
            ['store_name_en', 'LADOR Luxury Store', 'general'],
            ['tagline_ar', 'الأناقة والفخامة بين يديك', 'general'],
            ['tagline_en', 'Timeless Elegance & Luxury', 'general'],
            ['enable_2fa', 'false', 'general'],

            // Shipping Cost Config (Yemeni Rial or USD)
            ['shipping_rates', json_encode([
                'صنعاء' => 2.00,
                'عدن' => 4.00,
                'تعز' => 5.00,
                'حضرموت' => 6.00,
                'الحديدة' => 4.00,
                'إب' => 3.00,
            ], JSON_UNESCAPED_UNICODE), 'general'],

            // SEO Metadata
            ['seo_title_ar', 'متجر لادور الفاخر - ساعات وإكسسوارات رجالية ونسائية فاخرة', 'seo'],
            ['seo_title_en', 'LADOR Luxury Store - Premium Watches & Accessories', 'seo'],
            ['seo_description_ar', 'متجر لادور يوفر أفخر الساعات السويسرية والإكسسوارات النسائية عالية الجودة باللون الذهبي والأخضر الزمردي المميز.', 'seo'],
            ['seo_description_en', 'LADOR Store offers the finest luxury Swiss watches and high-end women accessories with unique emerald green and royal gold themes.', 'seo'],
            ['seo_keywords', 'watches, accessories, luxury store, yemen, watches yemen, lador, ساعات, إكسسوارات, متجر ساعات, ساعات فخمة', 'seo'],

            // AI Config
            ['ai_welcome_message_ar', 'أهلاً بك! أنا مساعد لادور الذكي، كيف يمكنني مساعدتك في اختيار الساعة أو الهدية المثالية اليوم؟', 'ai'],
            ['ai_welcome_message_en', 'Welcome! I am LADOR AI Assistant. How can I help you choose the perfect watch or gift today?', 'ai'],
        ];

        foreach ($settings as $s) {
            Setting::create([
                'key' => $s[0],
                'value' => $s[1],
                'group' => $s[2]
            ]);
        }

        // 4. Social Links
        $socials = [
            ['WhatsApp', 'https://wa.me/967777777777', 'whatsapp'],
            ['Instagram', 'https://instagram.com/lador.luxury', 'instagram'],
            ['Facebook', 'https://facebook.com/lador.luxury', 'facebook'],
            ['TikTok', 'https://tiktok.com/@lador.luxury', 'tiktok'],
            ['Telegram', 'https://t.me/lador_luxury', 'telegram'],
            ['Snapchat', 'https://snapchat.com/add/lador.luxury', 'snapchat'],
            ['YouTube', 'https://youtube.com/@lador.luxury', 'youtube'],
            ['X', 'https://x.com/lador_luxury', 'twitter'],
        ];

        foreach ($socials as $soc) {
            SocialLink::create([
                'platform' => $soc[0],
                'url' => $soc[1],
                'icon' => $soc[2],
                'is_active' => true
            ]);
        }

        // 5. Brands
        $brands = [
            ['Lador Original', 'lador-original', 'FINEST LADOR PIECES'],
            ['Rolex', 'rolex', 'Oyster Perpetual Luxury Watches'],
            ['Cartier', 'cartier', 'High-End Accessories & Jewelry'],
            ['Audemars Piguet', 'audemars-piguet', 'Classic Royal Oak Designs']
        ];

        $brandModels = [];
        foreach ($brands as $b) {
            $brandModels[$b[1]] = Brand::create([
                'name' => $b[0],
                'slug' => $b[1],
                'description' => $b[2],
                'is_active' => true
            ]);
        }

        // 6. Categories
        $catWatchesMen = Category::create([
            'name_ar' => 'ساعات رجالية',
            'name_en' => "Men's Watches",
            'slug' => 'mens-watches',
            'is_active' => true,
            'display_order' => 1
        ]);

        $catWatchesWomen = Category::create([
            'name_ar' => 'ساعات نسائية',
            'name_en' => "Women's Watches",
            'slug' => 'womens-watches',
            'is_active' => true,
            'display_order' => 2
        ]);

        $catAccessoriesWomen = Category::create([
            'name_ar' => 'إكسسوارات نسائية',
            'name_en' => "Women's Accessories",
            'slug' => 'womens-accessories',
            'is_active' => true,
            'display_order' => 3
        ]);

        // 7. Products
        $productsData = [
            [
                'name_ar' => 'ساعة لادور كلاسيك كرونوغراف - ذهبي ملكي',
                'name_en' => 'Lador Classic Chronograph - Royal Gold',
                'slug' => 'lador-classic-chronograph-gold',
                'description_ar' => 'ساعة كلاسيكية فاخرة من تشكيلة لادور الخاصة. تتميز بهيكل مطلي بالذهب الملكي عيار 24 مع ميناء أخضر زمردي عميق، مما يعكس الهوية البصرية الحقيقية لعلامتنا التجارية. مقاومة للماء ومزودة بزجاج ياقوتي مقاوم للخدش.',
                'description_en' => 'An elite classic watch from LADOR signature collection. Features a 24k gold-plated case with a deep emerald green dial, reflecting our true brand identity. Water resistant with scratch-resistant sapphire crystal.',
                'price' => 350.00,
                'compare_at_price' => 450.00,
                'sku' => 'LDR-CH-GLD',
                'stock_quantity' => 10,
                'brand_id' => $brandModels['lador-original']->id,
                'category_id' => $catWatchesMen->id,
                'warranty_info' => '3 Years',
                'materials' => '24K Gold-Plated Stainless Steel, Sapphire Glass',
                'display_order' => 1,
            ],
            [
                'name_ar' => 'ساعة رولكس ديت جست - أخضر زمردي وذهبي',
                'name_en' => 'Rolex Datejust - Emerald & Gold',
                'slug' => 'rolex-datejust-emerald-gold',
                'description_ar' => 'ساعة رولكس الأيقونية مع ميناء أخضر زمردي مذهل وإطار مضلع مصنوع من الذهب الأصفر عيار 18 قيراط. تزاوج فريد بين الهيبة والفخامة.',
                'description_en' => 'The iconic Rolex Datejust with a stunning emerald green dial and an 18k yellow gold fluted bezel. A perfect marriage of prestige and luxury.',
                'price' => 1250.00,
                'compare_at_price' => 1400.00,
                'sku' => 'RLX-DJ-EMG',
                'stock_quantity' => 3,
                'brand_id' => $brandModels['rolex']->id,
                'category_id' => $catWatchesMen->id,
                'warranty_info' => '5 Years',
                'materials' => 'Oystersteel & 18K Yellow Gold',
                'display_order' => 2,
            ],
            [
                'name_ar' => 'ساعة كارتييه سانتوس ديموزيل - نسائية فاخرة',
                'name_en' => 'Cartier Santos Demoiselle - Luxury Women',
                'slug' => 'cartier-santos-demoiselle-women',
                'description_ar' => 'ساعة نسائية بالغة الرقة والجمال من كارتييه. هيكل مربع صغير مصقول من الذهب الوردي عيار 18 مع عقارب فولاذية زرقاء مألوفة، مصممة للمرأة التي تقدر التفاصيل الراقية.',
                'description_en' => 'An exquisite watch for women from Cartier. Small polished 18k rose gold square case with signature blued-steel sword hands, designed for the woman who values details.',
                'price' => 780.00,
                'compare_at_price' => 900.00,
                'sku' => 'CRT-SD-WMN',
                'stock_quantity' => 5,
                'brand_id' => $brandModels['cartier']->id,
                'category_id' => $catWatchesWomen->id,
                'warranty_info' => '2 Years',
                'materials' => '18K Rose Gold, Roman Dial',
                'display_order' => 3,
            ],
            [
                'name_ar' => 'سوار كارتييه لوف الأنيق - ذهب ملكي عيار 18',
                'name_en' => 'Cartier Love Bracelet - 18K Royal Gold',
                'slug' => 'cartier-love-bracelet-gold',
                'description_ar' => 'سوار كارتييه الشهير من مجموعة لوف بتصميمه اللولبي المميز، صياغة فائقة الفخامة من الذهب الأصفر عيار 18 قيراط. يرمز للحب الأبدي والأناقة المعاصرة.',
                'description_en' => 'The famous Cartier Love Bracelet featuring signature screw design, forged from solid 18k yellow gold. Represents eternal love and contemporary grace.',
                'price' => 450.00,
                'compare_at_price' => 520.00,
                'sku' => 'CRT-LB-GLD',
                'stock_quantity' => 8,
                'brand_id' => $brandModels['cartier']->id,
                'category_id' => $catAccessoriesWomen->id,
                'warranty_info' => 'Lifetime Warranty',
                'materials' => 'Solid 18K Yellow Gold',
                'display_order' => 4,
            ]
        ];

        foreach ($productsData as $data) {
            $product = Product::create($data);
            
            // Generate mock placeholder image path (client will render default or handle paths)
            ProductImage::create([
                'product_id' => $product->id,
                'image_path' => "/images/products/{$product->slug}.png",
                'is_primary' => true,
                'display_order' => 1
            ]);
        }

        // 8. Default Coupons
        Coupon::create([
            'code' => 'LADOR10',
            'discount_type' => 'percentage',
            'discount_value' => 10.00,
            'min_order_amount' => 100.00,
            'expires_at' => now()->addYear(),
            'usage_limit' => 500,
            'is_active' => true
        ]);

        Coupon::create([
            'code' => 'LADORGOLD',
            'discount_type' => 'fixed',
            'discount_value' => 50.00,
            'min_order_amount' => 400.00,
            'expires_at' => now()->addYear(),
            'usage_limit' => 100,
            'is_active' => true
        ]);

        // 9. Banners
        Banner::create([
            'title' => 'أناقة لا تفنى مع ساعات لادور الفاخرة',
            'image' => '/images/banners/banner1.jpg',
            'link' => '/collections/mens-watches',
            'display_order' => 1,
            'is_active' => true
        ]);

        Banner::create([
            'title' => 'مجموعة الذهب الملكي والإكسسوارات الفاخرة',
            'image' => '/images/banners/banner2.jpg',
            'link' => '/collections/womens-accessories',
            'display_order' => 2,
            'is_active' => true
        ]);
    }
}
