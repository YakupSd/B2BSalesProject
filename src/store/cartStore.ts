import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '../types';

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) => {
        const currentItems = get().items;
        const existingItem = currentItems.find(i => i.productId === newItem.productId);
        
        if (existingItem) {
          set({
            items: currentItems.map(i => 
              i.productId === newItem.productId 
                ? { ...i, quantity: i.quantity + newItem.quantity }
                : i
            )
          });
        } else {
          set({ items: [...currentItems, newItem] });
        }
      },
      removeItem: (productId) => {
        set({ items: get().items.filter(i => i.productId !== productId) });
      },
      updateQuantity: (productId, quantity) => {
        set({
          items: get().items.map(i => 
            i.productId === productId ? { ...i, quantity } : i
          )
        });
      },
      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: () => get().items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0),
    }),
    {
      name: 'frimpeks-cart',
    }
  )
);
