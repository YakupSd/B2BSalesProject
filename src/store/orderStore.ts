import { create } from 'zustand';
import { Order } from '../types';
import { MOCK_ORDERS } from '../utils/mockData';

interface OrderState {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  cancelOrder: (id: string) => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: MOCK_ORDERS,
  addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
  updateOrderStatus: (id, status) => set((state) => ({
    orders: state.orders.map(o => o.id === id ? { ...o, status, updatedAt: new Date().toISOString() } : o)
  })),
  updateOrder: (id, updates) => set((state) => ({
    orders: state.orders.map(o => o.id === id ? { ...o, ...updates, updatedAt: new Date().toISOString() } : o)
  })),
  cancelOrder: (id) => set((state) => ({
    orders: state.orders.map(o => o.id === id ? { ...o, status: 'cancelled', updatedAt: new Date().toISOString() } : o)
  })),
}));
