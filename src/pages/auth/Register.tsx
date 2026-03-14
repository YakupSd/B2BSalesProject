import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { User, Building2, Phone, Mail, Lock, ArrowRight } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Şifreler eşleşmiyor.');
      return;
    }

    setIsLoading(true);
    try {
      const success = await register({
        name: formData.name,
        company: formData.company,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
      });

      if (success) {
        toast.success('Hesabınız başarıyla oluşturuldu.');
        navigate('/customer/dashboard');
      }
    } catch (error) {
      toast.error('Kayıt sırasında bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Yeni Hesap Oluştur" 
      subtitle="Frimpeks B2B dünyasına katılmak için formu doldurun."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              name="name"
              placeholder="Ad Soyad"
              className="pl-10"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              name="company"
              placeholder="Şirket Adı"
              className="pl-10"
              value={formData.company}
              onChange={handleChange}
              required
            />
          </div>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              name="phone"
              placeholder="Telefon Numarası"
              className="pl-10"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              name="email"
              type="email"
              placeholder="E-posta Adresi"
              className="pl-10"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              name="password"
              type="password"
              placeholder="Şifre"
              className="pl-10"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              name="confirmPassword"
              type="password"
              placeholder="Şifre Tekrar"
              className="pl-10"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" className="w-full" isLoading={isLoading}>
            Kayıt Ol
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        <div className="text-center text-sm text-slate-600">
          Zaten hesabınız var mı?{' '}
          <Link to="/login" className="font-bold text-primary hover:text-accent transition-colors">
            Giriş Yapın
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Register;
