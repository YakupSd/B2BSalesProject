import { create } from 'zustand';
import { User } from '../types';
import { MOCK_USERS } from '../utils/mockData';

interface CustomerState {
  customers: User[];
  setCustomers: (customers: User[]) => void;
  updateCustomer: (customer: User) => void;
  toggleCustomerStatus: (id: string) => void;
}

export const useCustomerStore = create<CustomerState>((set) => ({
  customers: MOCK_USERS.filter(u => u.role === 'customer'),
  setCustomers: (customers) => set({ customers }),
  updateCustomer: (customer) => set((state) => ({
    customers: state.customers.map(c => c.id === customer.id ? customer : c)
  })),
  toggleCustomerStatus: (id) => set((state) => ({
    customers: state.customers.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c)
  })),
}));
