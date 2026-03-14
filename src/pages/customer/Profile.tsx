import { useState } from 'react';
import React from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  Building2, 
  Mail, 
  Phone, 
  Shield, 
  Edit2, 
  Save, 
  X, 
  Lock,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

const Profile = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    company: user?.company || '',
    phone: user?.phone || '',
    email: user?.email || '',
  });

  const handleSave = () => {
    // In a real app, update store/API
    setIsEditing(false);
    toast.success('Profil bilgileriniz güncellendi.');
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      company: user?.company || '',
      phone: user?.phone || '',
      email: user?.email || '',
    });
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-primary">Profil Ayarları</h1>
        <Badge variant="success" className="px-4 py-1">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Aktif Hesap
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <Card className="lg:col-span-1">
          <CardContent className="p-8 flex flex-col items-center text-center">
            <div className="h-24 w-24 rounded-full bg-accent flex items-center justify-center text-white text-3xl font-bold shadow-lg mb-4">
              {user?.avatarInitials}
            </div>
            <h2 className="text-xl font-bold text-primary">{user?.name}</h2>
            <p className="text-slate-500 text-sm mb-6">{user?.company}</p>
            
            <div className="w-full space-y-3 pt-6 border-t border-slate-100">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Müşteri ID:</span>
                <span className="font-mono font-bold text-primary">#{user?.id}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Kayıt Tarihi:</span>
                <span className="font-medium text-primary">14 Mart 2024</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Info & Settings */}
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100">
              <CardTitle className="text-lg">Şirket Bilgileri</CardTitle>
              {!isEditing ? (
                <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Düzenle
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={handleCancel}>
                    <X className="h-4 w-4 mr-2" />
                    İptal
                  </Button>
                  <Button size="sm" onClick={handleSave}>
                    <Save className="h-4 w-4 mr-2" />
                    Kaydet
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    <User className="h-3 w-3" />
                    Yetkili Ad Soyad
                  </label>
                  {isEditing ? (
                    <Input 
                      value={formData.name} 
                      onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    />
                  ) : (
                    <p className="text-primary font-medium">{formData.name}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Building2 className="h-3 w-3" />
                    Şirket Ünvanı
                  </label>
                  {isEditing ? (
                    <Input 
                      value={formData.company} 
                      onChange={(e) => setFormData({...formData, company: e.target.value})} 
                    />
                  ) : (
                    <p className="text-primary font-medium">{formData.company}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Mail className="h-3 w-3" />
                    E-posta Adresi
                  </label>
                  {isEditing ? (
                    <Input 
                      value={formData.email} 
                      onChange={(e) => setFormData({...formData, email: e.target.value})} 
                    />
                  ) : (
                    <p className="text-primary font-medium">{formData.email}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Phone className="h-3 w-3" />
                    Telefon
                  </label>
                  {isEditing ? (
                    <Input 
                      value={formData.phone} 
                      onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                    />
                  ) : (
                    <p className="text-primary font-medium">{formData.phone}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-lg">Güvenlik</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center">
                    <Lock className="h-5 w-5 text-slate-500" />
                  </div>
                  <div>
                    <h4 className="font-bold text-primary">Şifre Değiştir</h4>
                    <p className="text-sm text-slate-500">Hesap güvenliğiniz için şifrenizi düzenli olarak güncelleyin.</p>
                  </div>
                </div>
                <Button variant="outline">Güncelle</Button>
              </div>
              <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-slate-500" />
                  </div>
                  <div>
                    <h4 className="font-bold text-primary">İki Faktörlü Doğrulama</h4>
                    <p className="text-sm text-slate-500">Giriş yaparken ek bir güvenlik katmanı ekleyin.</p>
                  </div>
                </div>
                <Button variant="outline">Etkinleştir</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
