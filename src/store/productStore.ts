import { create } from 'zustand';
import { Product } from '../types';
import { MOCK_PRODUCTS } from '../utils/mockData';

interface ProductState {
  products: Product[];
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  decrementStock: (productId: string, quantity: number) => void;
}

export const useProductStore = create<ProductState>((set) => ({
  products: MOCK_PRODUCTS,
  setProducts: (products) => set({ products }),
  addProduct: (product) => set((state) => ({ products: [product, ...state.products] })),
  updateProduct: (id, updates) => set((state) => ({
    products: state.products.map(p => p.id === id ? { ...p, ...updates } : p)
  })),
  deleteProduct: (id) => set((state) => ({
    products: state.products.filter(p => p.id !== id)
  })),
  decrementStock: (productId, quantity) => set((state) => ({
    products: state.products.map(p => 
      p.id === productId ? { ...p, stock: Math.max(0, p.stock - quantity) } : p
    )
  })),
}));
