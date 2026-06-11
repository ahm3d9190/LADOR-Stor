import { create } from 'zustand';

export interface Product {
  id: number;
  name_ar: string;
  name_en: string;
  slug: string;
  price: number;
  compare_at_price?: number | null;
  sku?: string;
  stock_quantity?: number;
  track_stock?: boolean;
  materials?: string | null;
  brand?: { name: string };
  category?: { name_ar: string; name_en: string };
  primary_image?: { image_path: string };
  description_ar?: string;
  description_en?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  coupon: { code: string; type: string; value: number } | null;
  shippingCost: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  applyCoupon: (coupon: { code: string; type: string; value: number } | null) => void;
  setShippingCost: (cost: number) => void;
  clearCart: () => void;
  getTotals: () => { subtotal: number; discount: number; shipping: number; total: number };
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  coupon: null,
  shippingCost: 5.00, // default shipping

  addItem: (product, quantity = 1) => set((state) => {
    const existingIndex = state.items.findIndex(item => item.product.id === product.id);
    let newItems = [...state.items];

    if (existingIndex > -1) {
      const newQty = newItems[existingIndex].quantity + quantity;
      // enforce stock limit if tracked
      if (!product.track_stock || newQty <= (product.stock_quantity ?? 0)) {
        newItems[existingIndex].quantity = newQty;
      }
    } else {
      newItems.push({ product, quantity });
    }

    return { items: newItems };
  }),

  removeItem: (productId) => set((state) => ({
    items: state.items.filter(item => item.product.id !== productId)
  })),

  updateQuantity: (productId, quantity) => set((state) => ({
    items: state.items.map(item => 
      item.product.id === productId 
        ? { ...item, quantity: Math.max(1, quantity) } 
        : item
    )
  })),

  applyCoupon: (coupon) => set({ coupon }),

  setShippingCost: (shippingCost) => set({ shippingCost }),

  clearCart: () => set({ items: [], coupon: null }),

  getTotals: () => {
    const { items, coupon, shippingCost } = get();
    const subtotal = items.reduce((sum, item) => sum + (Number(item.product.price) * item.quantity), 0);
    
    let discount = 0;
    if (coupon) {
      if (coupon.type === 'percentage') {
        discount = Number((subtotal * (coupon.value / 100)).toFixed(2));
      } else {
        discount = Math.min(coupon.value, subtotal);
      }
    }

    const total = Math.max(0, (subtotal - discount) + shippingCost);

    return {
      subtotal,
      discount,
      shipping: shippingCost,
      total
    };
  }
}));
