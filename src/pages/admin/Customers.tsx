import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Download, 
  Eye, 
  UserX, 
  UserCheck, 
  Mail, 
  Phone, 
  Building2, 
  Calendar,
  TrendingUp,
  ShoppingBag,
  ExternalLink,
  ChevronRight,
  Users,
  Clock
} from 'lucide-react';
import { useCustomerStore } from '../../store/customerStore';
import { useOrderStore } from '../../store/orderStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent } from '../../components/ui/Card';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../hooks/useToast';
import { formatPrice, formatDate, getStatusColor } from '../../utils/formatters';
import { User, Order } from '../../types';

const Customers = () => {
  const { customers, toggleCustomerStatus } = useCustomerStore();
  const { orders } = useOrderStore();
  const toast = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const customerStats = useMemo(() => {
    return customers.map(customer => {
      const customerOrders = orders.filter(o => o.customerId === customer.id);
      const totalSpent = customerOrders.reduce((sum, o) => o.status !== 'cancelled' ? sum + o.totalAmount : sum, 0);
      return {
        ...customer,
        ordersCount: customerOrders.length,
        totalSpent
      };
    });
  }, [customers, orders]);

  const filteredCustomers = useMemo(() => {
    return customerStats.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [customerStats, searchTerm]);

  const handleToggleStatus = (id: string, name: string, currentStatus: boolean) => {
    toggleCustomerStatus(id);
    toast.success(`${name} isimli müşteri hesabı ${currentStatus ? 'pasifleştirildi' : 'aktifleştirildi'}.`);
  };

  const handleOpenDetail = (customer: User) => {
    setSelectedCustomer(customer);
    setIsDetailModalOpen(true);
  };

  const handleExportCSV = () => {
    const headers = ['İsim', 'Şirket', 'E-posta', 'Telefon', 'Sipariş Sayısı', 'Toplam Harcama', 'Katılım Tarihi', 'Durum'];
    const data = filteredCustomers.map(c => [
      c.name,
      c.company,
      c.email,
      c.phone || '-',
      c.ordersCount,
      c.totalSpent,
      c.createdAt,
      c.isActive ? 'Aktif' : 'Pasif'
    ]);

    const csvContent = [
      headers.join(','),
      ...data.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `frimpeks_musteri_listesi_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Müşteri listesi CSV olarak indirildi.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-primary">Müşteri Yönetimi</h1>
          <p className="text-slate-500">Kayıtlı müşterileri görüntüleyin, sipariş geçmişlerini inceleyin ve hesap durumlarını yönetin.</p>
        </div>
        <Button onClick={handleExportCSV} variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          CSV Olarak Dışa Aktar
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="İsim, şirket veya e-posta ile ara..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Customers Table */}
      <div className="bg-surface rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <Table headers={['Müşteri', 'Şirket', 'İletişim', 'Sipariş', 'Toplam Harcama', 'Durum', 'İşlemler']}>
          {filteredCustomers.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold text-xs">
                    {customer.avatarInitials}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-primary">{customer.name}</span>
                    <span className="text-xs text-slate-500">ID: {customer.id}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="font-medium text-slate-700">{customer.company}</TableCell>
              <TableCell>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Mail className="h-3 w-3" />
                    {customer.email}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Phone className="h-3 w-3" />
                    {customer.phone || 'Belirtilmemiş'}
                  </div>
                </div>
              </TableCell>
              <TableCell className="font-bold text-primary">{customer.ordersCount}</TableCell>
              <TableCell className="font-bold text-accent">{formatPrice(customer.totalSpent)}</TableCell>
              <TableCell>
                <Badge variant={customer.isActive ? 'success' : 'outline'}>
                  {customer.isActive ? 'Aktif' : 'Pasif'}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-slate-400 hover:bg-slate-100"
                    onClick={() => handleOpenDetail(customer)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className={`h-8 w-8 ${customer.isActive ? 'text-danger hover:bg-danger/10' : 'text-success hover:bg-success/10'}`}
                    onClick={() => handleToggleStatus(customer.id, customer.name, customer.isActive)}
                  >
                    {customer.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </Table>
        {filteredCustomers.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-primary">Müşteri bulunamadı</h3>
            <p className="text-slate-500">Arama kriterlerinize uygun müşteri kaydı bulunmamaktadır.</p>
          </div>
        )}
      </div>

      {/* Customer Detail Modal */}
      <CustomerDetailModal 
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        customer={selectedCustomer}
        orders={orders.filter(o => o.customerId === selectedCustomer?.id)}
      />
    </div>
  );
};

interface CustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: User | null;
  orders: Order[];
}

const CustomerDetailModal = ({ isOpen, onClose, customer, orders }: CustomerDetailModalProps) => {
  if (!customer) return null;

  const totalSpent = orders.reduce((sum, o) => o.status !== 'cancelled' ? sum + o.totalAmount : sum, 0);
  const lastOrder = orders.length > 0 ? orders[0] : null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Müşteri Detayı"
      className="max-w-4xl"
    >
      <div className="space-y-8">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="h-24 w-24 rounded-2xl bg-primary text-white flex items-center justify-center text-3xl font-bold shadow-xl shadow-primary/20">
            {customer.avatarInitials}
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-display font-bold text-primary">{customer.name}</h2>
              <Badge variant={customer.isActive ? 'success' : 'outline'}>
                {customer.isActive ? 'Aktif Hesap' : 'Pasif Hesap'}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
              <div className="flex items-center gap-1.5">
                <Building2 className="h-4 w-4" />
                {customer.company}
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="h-4 w-4" />
                {customer.email}
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="h-4 w-4" />
                {customer.phone || 'Telefon belirtilmemiş'}
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                Katılım: {formatDate(customer.createdAt)}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-accent/10 rounded-lg">
                <ShoppingBag className="h-5 w-5 text-accent" />
              </div>
              <span className="text-sm font-medium text-slate-500">Toplam Sipariş</span>
            </div>
            <p className="text-2xl font-bold text-primary">{orders.length}</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-success/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-success" />
              </div>
              <span className="text-sm font-medium text-slate-500">Toplam Harcama</span>
            </div>
            <p className="text-2xl font-bold text-primary">{formatPrice(totalSpent)}</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <span className="text-sm font-medium text-slate-500">Son Sipariş</span>
            </div>
            <p className="text-lg font-bold text-primary">{lastOrder ? formatDate(lastOrder.createdAt) : 'Yok'}</p>
          </div>
        </div>

        {/* Orders Table */}
        <div className="space-y-4">
          <h3 className="text-lg font-display font-bold text-primary">Sipariş Geçmişi</h3>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <Table headers={['Sipariş ID', 'Tarih', 'Ürünler', 'Toplam', 'Durum']}>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs font-bold text-accent">#{order.id}</TableCell>
                  <TableCell className="text-xs text-slate-500">{formatDate(order.createdAt)}</TableCell>
                  <TableCell className="text-xs">{order.items.length} Kalem</TableCell>
                  <TableCell className="font-bold text-sm">{formatPrice(order.totalAmount)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[10px] ${getStatusColor(order.status)}`}>
                      {order.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </Table>
            {orders.length === 0 && (
              <div className="p-8 text-center text-slate-400 italic text-sm">
                Henüz sipariş bulunmamaktadır.
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={onClose}>Kapat</Button>
        </div>
      </div>
    </Modal>
  );
};

export default Customers;
