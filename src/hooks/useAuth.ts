import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { user, role, isAuthenticated, login, register, logout } = useAuthStore();

  return {
    user,
    role,
    isAuthenticated,
    login,
    register,
    logout,
    isAdmin: role === 'admin',
    isCustomer: role === 'customer',
  };
};
