<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Searchable;

class Product extends Model
{
    use Searchable;

    protected $fillable = [
        'name_ar',
        'name_en',
        'slug',
        'description_ar',
        'description_en',
        'price',
        'compare_at_price',
        'sku',
        'barcode',
        'stock_quantity',
        'track_stock',
        'is_active',
        'brand_id',
        'category_id',
        'warranty_info',
        'materials',
        'display_order',
        'seo_title',
        'seo_description',
        'seo_keywords'
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'compare_at_price' => 'decimal:2',
        'stock_quantity' => 'integer',
        'track_stock' => 'boolean',
        'is_active' => 'boolean',
    ];

    /**
     * Get the indexable data array for the model.
     * Used by Algolia Scout.
     */
    public function toSearchableArray(): array
    {
        return [
            'id' => $this->id,
            'name_ar' => $this->name_ar,
            'name_en' => $this->name_en,
            'sku' => $this->sku,
            'description_ar' => $this->description_ar,
            'description_en' => $this->description_en,
            'brand' => $this->brand ? $this->brand->name : null,
            'category_ar' => $this->category ? $this->category->name_ar : null,
            'category_en' => $this->category ? $this->category->name_en : null,
            'price' => (float) $this->price,
            'materials' => $this->materials,
        ];
    }

    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class)->orderBy('display_order');
    }

    public function primaryImage()
    {
        return $this->hasOne(ProductImage::class)->where('is_primary', true);
    }

    public function videos()
    {
        return $this->hasMany(ProductVideo::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function approvedReviews()
    {
        return $this->hasMany(Review::class)->where('is_approved', true);
    }

    public function getAverageRatingAttribute()
    {
        return $this->approvedReviews()->avg('rating') ?: 0.0;
    }
}
