import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Mail, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Lütfen tüm alanları doldurun.');
      return;
    }

    setIsLoading(true);
    try {
      const success = await login(email, password);
      if (success) {
        toast.success('Başarıyla giriş yapıldı.');
        // Role based redirect is handled by the router or here
        const role = email.includes('admin') ? 'admin' : 'customer';
        navigate(`/${role}/dashboard`);
      } else {
        toast.error('Geçersiz e-posta veya şifre.');
      }
    } catch (error: any) {
      toast.error(error.message || 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Hoş Geldiniz" 
      subtitle="B2B portalına erişmek için hesabınıza giriş yapın."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              type="email"
              placeholder="E-posta adresi"
              className="pl-10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              type="password"
              placeholder="Şifre"
              className="pl-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input 
              type="checkbox" 
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-accent focus:ring-accent" 
            />
            <span className="text-sm text-slate-600 group-hover:text-primary transition-colors">Beni hatırla</span>
          </label>
          <Link to="#" className="text-sm font-medium text-accent hover:underline">Şifremi unuttum</Link>
        </div>

        <Button type="submit" className="w-full" isLoading={isLoading}>
          Giriş Yap
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>

        <div className="text-center text-sm text-slate-600">
          Hesabınız yok mu?{' '}
          <Link to="/register" className="font-bold text-primary hover:text-accent transition-colors">
            Hemen Kaydolun
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Login;
