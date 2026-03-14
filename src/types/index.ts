export type UserRole = 'admin' | 'customer';

export interface User {
  id: string;
  email: string;
  password?: string;
  name: string;
  company: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  isActive: boolean;
  avatarInitials: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  unit: string;
  images: string[];
  isActive: boolean;
  createdAt: string;
  salesCount: number;
}

export interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unit: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  price?: number; // Alias for unitPrice to avoid lint errors in some components
  unit: string;
  subtotal: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerCompany: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  note?: string;
  internalNote?: string;
  trackingNumber?: string;
}
