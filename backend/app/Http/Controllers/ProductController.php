<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;
use App\Models\Category;
use App\Models\Brand;
use App\Models\Review;
use App\Models\Wishlist;
use Illuminate\Support\Facades\Validator;

class ProductController extends Controller
{
    /**
     * Get products list with filters and sorting
     */
    public function index(Request $request)
    {
        $query = Product::with(['brand', 'category', 'primaryImage'])->where('is_active', true);

        // Search Filter (checks search parameter)
        if ($request->has('search') && !empty($request->search)) {
            // If scout is enabled, we use Scout search.
            if (config('scout.driver') === 'algolia') {
                $searchResultIds = Product::search($request->search)->keys();
                $query->whereIn('id', $searchResultIds);
            } else {
                // Fallback to simple DB search
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('name_ar', 'like', "%{$search}%")
                      ->orWhere('name_en', 'like', "%{$search}%")
                      ->orWhere('sku', 'like', "%{$search}%")
                      ->orWhere('description_ar', 'like', "%{$search}%")
                      ->orWhere('description_en', 'like', "%{$search}%");
                });
            }
        }

        // Category Filter
        if ($request->has('category') && !empty($request->category)) {
            $categorySlug = $request->category;
            $category = Category::where('slug', $categorySlug)->first();
            if ($category) {
                // Get this category and all its children
                $categoryIds = Category::where('parent_id', $category->id)->pluck('id')->toArray();
                $categoryIds[] = $category->id;
                $query->whereIn('category_id', $categoryIds);
            }
        }

        // Brand Filter
        if ($request->has('brand') && !empty($request->brand)) {
            $brandSlugs = is_array($request->brand) ? $request->brand : explode(',', $request->brand);
            $brandIds = Brand::whereIn('slug', $brandSlugs)->pluck('id');
            $query->whereIn('brand_id', $brandIds);
        }

        // Price Filter
        if ($request->has('min_price') && is_numeric($request->min_price)) {
            $query->where('price', '>=', $request->min_price);
        }
        if ($request->has('max_price') && is_numeric($request->max_price)) {
            $query->where('price', '<=', $request->max_price);
        }

        // Sorting
        $sort = $request->get('sort', 'newest');
        switch ($sort) {
            case 'price_low_high':
                $query->orderBy('price', 'asc');
                break;
            case 'price_high_low':
                $query->orderBy('price', 'desc');
                break;
            case 'popular':
                // For simplicity, sort by display order or stock, in production sort by total sales
                $query->orderBy('display_order', 'asc');
                break;
            case 'newest':
            default:
                $query->orderBy('created_at', 'desc');
                break;
        }

        $perPage = $request->get('per_page', 12);
        $products = $query->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'data' => $products
        ]);
    }

    /**
     * Show single product details
     */
    public function show($slug)
    {
        $product = Product::with([
            'brand', 
            'category', 
            'images', 
            'videos', 
            'approvedReviews.user'
        ])
        ->where('slug', $slug)
        ->where('is_active', true)
        ->first();

        if (!$product) {
            return response()->json(['status' => 'error', 'message' => 'Product not found.'], 404);
        }

        // Get related products (same category, excluding this one)
        $relatedProducts = Product::with(['brand', 'primaryImage'])
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('is_active', true)
            ->limit(4)
            ->get();

        return response()->json([
            'status' => 'success',
            'product' => $product,
            'related' => $relatedProducts,
            'rating' => $product->average_rating
        ]);
    }

    /**
     * Write review for a product
     */
    public function addReview(Request $request, $productId)
    {
        $validator = Validator::make($request->all(), [
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $product = Product::find($productId);
        if (!$product) {
            return response()->json(['status' => 'error', 'message' => 'Product not found.'], 404);
        }

        $user = $request->user();

        // Check if user already reviewed this product
        $existing = Review::where('user_id', $user->id)->where('product_id', $productId)->first();
        if ($existing) {
            return response()->json(['status' => 'error', 'message' => 'You have already reviewed this product.'], 400);
        }

        $review = Review::create([
            'product_id' => $productId,
            'user_id' => $user->id,
            'rating' => $request->rating,
            'comment' => $request->comment,
            'is_approved' => false // needs admin approval
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Review submitted successfully. It will be visible once approved by admin.',
            'review' => $review
        ], 201);
    }

    /**
     * Get wishlist items
     */
    public function getWishlist(Request $request)
    {
        $wishlist = Wishlist::with(['product.primaryImage', 'product.brand'])
            ->where('user_id', $request->user()->id)
            ->get();

        return response()->json([
            'status' => 'success',
            'wishlist' => $wishlist
        ]);
    }

    /**
     * Toggle item in wishlist
     */
    public function toggleWishlist(Request $request, $productId)
    {
        $userId = $request->user()->id;
        $product = Product::find($productId);
        
        if (!$product) {
            return response()->json(['status' => 'error', 'message' => 'Product not found.'], 404);
        }

        $item = Wishlist::where('user_id', $userId)->where('product_id', $productId)->first();

        if ($item) {
            $item->delete();
            return response()->json([
                'status' => 'success',
                'message' => 'Product removed from wishlist',
                'in_wishlist' => false
            ]);
        } else {
            Wishlist::create([
                'user_id' => $userId,
                'product_id' => $productId
            ]);
            return response()->json([
                'status' => 'success',
                'message' => 'Product added to wishlist',
                'in_wishlist' => true
            ]);
        }
    }

    /**
     * Get Categories list
     */
    public function getCategories()
    {
        $categories = Category::with('children')
            ->whereNull('parent_id')
            ->where('is_active', true)
            ->orderBy('display_order')
            ->get();

        return response()->json([
            'status' => 'success',
            'categories' => $categories
        ]);
    }
}
