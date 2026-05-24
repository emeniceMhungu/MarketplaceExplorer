/**
 * the UI views have zero visibility into how a product is
 * validated. The stock checking (Rule B) and rating restrictions
 * (Rule C) occur exclusively inside the state manager actions.
 * If an invalid item is triggered, the store sets an errorMessage
 * flag, which the UI screen observes to fire a native alert
 * layout cleanly, matching the Unidirectional Data Flow (UDF)
 * pattern.
 */

import { create } from "zustand";

export interface Product {
  id: number;
  title: string;
  price: number;
  rating: number;
  stock: number;
  thumbnail: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  errorMessage: string | null;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  clearError: () => void;
  getCartMetrics: () => {
    subtotal: number;
    discountAmount: number;
    finalTotal: number;
    isDiscountApplied: boolean;
  };
}

export const useCartStore = create<CartState>()((set, get) => ({
  items: [],
  errorMessage: null,

  clearError: () => set({ errorMessage: null }),

  addItem: (product, quantity = 1) => {
    set({ errorMessage: null });

    // Rule B: Enforce physical stock safety threshold
    if (product.stock === 0) {
      set({
        errorMessage: `Out of Stock: Cannot add ${product.title} to cart.`,
      });
      return;
    }

    // Rule C: Enforce minimum quality standards threshold (Rating floor)
    if (product.rating < 3.0) {
      set({
        errorMessage: `Quality Guardrail: ${product.title} does not meet minimum client rating requirements.`,
      });
      return;
    }

    const currentItems = get().items;
    const existingItemIndex = currentItems.findIndex(
      (item) => item.product.id === product.id,
    );

    if (existingItemIndex > -1) {
      const newQuantity = currentItems[existingItemIndex].quantity + quantity;

      if (newQuantity > product.stock) {
        set({
          errorMessage: `Allocation Limit reached. Only ${product.stock} units available.`,
        });
        return;
      }

      const updatedItems = [...currentItems];
      updatedItems[existingItemIndex].quantity = newQuantity;
      set({ items: updatedItems });
    } else {
      if (quantity > product.stock) {
        set({
          errorMessage: `Allocation Limit reached. Only ${product.stock} units available.`,
        });
        return;
      }
      set({ items: [...currentItems, { product, quantity }] });
    }
  },

  removeItem: (productId) => {
    const filteredItems = get().items.filter(
      (item) => item.product.id !== productId,
    );
    set({ items: filteredItems, errorMessage: null });
  },

  getCartMetrics: () => {
    const items = get().items;
    const subtotal = items.reduce(
      (acc, item) => acc + item.product.price * item.quantity,
      0,
    );

    // Rule D: Bulk multi-item discount trigger threshold ($5000)
    const eligibleForDiscount = subtotal > 5000;
    const discountAmount = eligibleForDiscount ? subtotal * 0.1 : 0;
    const finalTotal = subtotal - discountAmount;

    return {
      subtotal,
      discountAmount,
      finalTotal,
      isDiscountApplied: eligibleForDiscount,
    };
  },
}));
