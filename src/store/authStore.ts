import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, UserRole } from '../types';
import { MOCK_USERS } from '../utils/mockData';

interface AuthState {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Partial<User>) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      role: null,
      isAuthenticated: false,
      login: async (email, password) => {
        const foundUser = MOCK_USERS.find(u => u.email === email && u.password === password);
        if (foundUser) {
          if (!foundUser.isActive) {
            throw new Error('Hesabınız pasif durumdadır. Lütfen yönetici ile iletişime geçin.');
          }
          set({ user: foundUser, role: foundUser.role, isAuthenticated: true });
          return true;
        }
        return false;
      },
      register: async (userData) => {
        const newUser: User = {
          id: `u${Date.now()}`,
          email: userData.email!,
          password: userData.password!,
          name: userData.name!,
          company: userData.company!,
          phone: userData.phone!,
          role: 'customer',
          createdAt: new Date().toISOString(),
          isActive: true,
          avatarInitials: userData.name?.split(' ').map(n => n[0]).join('').toUpperCase() || '??',
        };
        // In a real app we'd save to DB, here we just set as current user
        set({ user: newUser, role: 'customer', isAuthenticated: true });
        return true;
      },
      logout: () => set({ user: null, role: null, isAuthenticated: false }),
    }),
    {
      name: 'frimpeks-auth',
    }
  )
);
