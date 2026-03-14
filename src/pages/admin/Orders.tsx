import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  Eye, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Package,
  ExternalLink,
  Printer,
  ChevronRight,
  User,
  Building2,
  Mail,
  Phone,
  FileText
} from 'lucide-react';
import { useOrderStore } from '../../store/orderStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent } from '../../components/ui/Card';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../hooks/useToast';
import { formatPrice, formatDate, getStatusColor } from '../../utils/formatters';
import { Order } from '../../types';

const Orders = () => {
  const { orders, updateOrderStatus, updateOrder } = useOrderStore();
  const toast = useToast();
  
  const [activeTab, setActiveTab] = useState<Order['status'] | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesTab = activeTab === 'all' || o.status === activeTab;
      const matchesSearch = o.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            o.customerCompany.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [orders, activeTab, searchTerm]);

  const stats = useMemo(() => {
    return {
      all: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      processing: orders.filter(o => o.status === 'processing').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
    };
  }, [orders]);

  const handleStatusUpdate = (id: string, status: Order['status']) => {
    updateOrderStatus(id, status);
    toast.success(`Sipariş durumu "${status}" olarak güncellendi.`);
  };

  const handleOpenDetail = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  };

  const tabs: { id: Order['status'] | 'all'; label: string; count: number }[] = [
    { id: 'all', label: 'Tümü', count: stats.all },
    { id: 'pending', label: 'Bekleyen', count: stats.pending },
    { id: 'processing', label: 'Hazırlanan', count: stats.processing },
    { id: 'shipped', label: 'Kargoda', count: stats.shipped },
    { id: 'delivered', label: 'Tamamlanan', count: stats.delivered },
    { id: 'cancelled', label: 'İptal', count: stats.cancelled },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-primary">Sipariş Yönetimi</h1>
          <p className="text-slate-500">Tüm müşteri siparişlerini takip edin ve durumlarını güncelleyin.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative px-4 py-3 text-sm font-medium transition-all ${
              activeTab === tab.id 
                ? 'text-accent border-b-2 border-accent' 
                : 'text-slate-500 hover:text-primary'
            }`}
          >
            <div className="flex items-center gap-2">
              {tab.label}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === tab.id ? 'bg-accent text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {tab.count}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Sipariş ID, müşteri veya şirket adı ile ara..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <div className="bg-surface rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <Table headers={['Sipariş ID', 'Müşteri / Şirket', 'Tarih', 'Ürünler', 'Toplam', 'Durum', 'İşlemler']}>
          {filteredOrders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-xs font-bold text-accent">#{order.id}</TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-bold text-primary">{order.customerName}</span>
                  <span className="text-xs text-slate-500">{order.customerCompany}</span>
                </div>
              </TableCell>
              <TableCell className="text-slate-500 text-xs">{formatDate(order.createdAt)}</TableCell>
              <TableCell>
                <div className="flex -space-x-2 overflow-hidden">
                  {order.items.slice(0, 3).map((item, i) => (
                    <div key={i} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-400">
                      {item.productName.substring(0, 1)}
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-600">
                      +{order.items.length - 3}
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell className="font-bold">{formatPrice(order.totalAmount)}</TableCell>
              <TableCell>
                <select 
                  className={`text-xs font-bold px-2 py-1 rounded-full border-none focus:ring-2 focus:ring-accent cursor-pointer ${getStatusColor(order.status)}`}
                  value={order.status}
                  onChange={(e) => handleStatusUpdate(order.id, e.target.value as Order['status'])}
                >
                  <option value="pending">Beklemede</option>
                  <option value="processing">Hazırlanıyor</option>
                  <option value="shipped">Kargoda</option>
                  <option value="delivered">Tamamlandı</option>
                  <option value="cancelled">İptal</option>
                </select>
              </TableCell>
              <TableCell>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-slate-400 hover:bg-slate-100"
                  onClick={() => handleOpenDetail(order)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </Table>
        {filteredOrders.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="h-8 w-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-primary">Sipariş bulunamadı</h3>
            <p className="text-slate-500">Bu kategoride veya arama kriterinde sipariş bulunmamaktadır.</p>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <OrderDetailModal 
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        order={selectedOrder}
        onUpdate={(id, updates) => {
          updateOrder(id, updates);
          toast.success('Sipariş başarıyla güncellendi.');
          if (selectedOrder) {
            setSelectedOrder({ ...selectedOrder, ...updates });
          }
        }}
      />
    </div>
  );
};

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  onUpdate: (id: string, updates: Partial<Order>) => void;
}

const OrderDetailModal = ({ isOpen, onClose, order, onUpdate }: OrderDetailModalProps) => {
  const [trackingNumber, setTrackingNumber] = useState(order?.trackingNumber || '');
  const [internalNote, setInternalNote] = useState(order?.internalNote || '');
  const [status, setStatus] = useState<Order['status']>(order?.status || 'pending');

  useMemo(() => {
    if (order) {
      setTrackingNumber(order.trackingNumber || '');
      setInternalNote(order.internalNote || '');
      setStatus(order.status);
    }
  }, [order, isOpen]);

  if (!order) return null;

  const handleSave = () => {
    onUpdate(order.id, {
      trackingNumber,
      internalNote,
      status
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const steps = [
    { id: 'pending', label: 'Beklemede', icon: Clock },
    { id: 'processing', label: 'Hazırlanıyor', icon: Package },
    { id: 'shipped', label: 'Kargoda', icon: Truck },
    { id: 'delivered', label: 'Tamamlandı', icon: CheckCircle2 },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === order.status);

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={`Sipariş Detayı: #${order.id}`}
      className="max-w-4xl"
    >
      <div className="space-y-8 print:p-0">
        {/* Status Stepper */}
        {order.status !== 'cancelled' && (
          <div className="relative flex justify-between items-center px-4">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 -z-10"></div>
            {steps.map((step, index) => {
              const isCompleted = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              return (
                <div key={step.id} className="flex flex-col items-center gap-2 bg-surface px-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isCompleted ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'bg-slate-100 text-slate-400'
                  } ${isCurrent ? 'ring-4 ring-accent/20' : ''}`}>
                    <step.icon className="h-5 w-5" />
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${
                    isCompleted ? 'text-accent' : 'text-slate-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {order.status === 'cancelled' && (
          <div className="p-4 bg-danger/10 rounded-xl flex items-center justify-center gap-3 text-danger">
            <XCircle className="h-6 w-6" />
            <span className="font-bold uppercase tracking-widest">BU SİPARİŞ İPTAL EDİLDİ</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Customer Info */}
          <div className="md:col-span-1 space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <User className="h-4 w-4" />
                Müşteri Bilgileri
              </h3>
              <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">
                    {order.customerName.substring(0, 1)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-primary">{order.customerName}</p>
                    <p className="text-xs text-slate-500">Müşteri ID: {order.customerId}</p>
                  </div>
                </div>
                <div className="pt-2 space-y-2 border-t border-slate-200">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Building2 className="h-3 w-3" />
                    {order.customerCompany}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Mail className="h-3 w-3" />
                    customer@example.com
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Phone className="h-3 w-3" />
                    +90 555 123 4567
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Lojistik
              </h3>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500">Takip Numarası</label>
                  <Input 
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="Örn: TR123456789"
                    className="text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500">Sipariş Durumu</label>
                  <select 
                    className="w-full h-10 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent focus:outline-none transition-all text-sm"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Order['status'])}
                  >
                    <option value="pending">Beklemede</option>
                    <option value="processing">Hazırlanıyor</option>
                    <option value="shipped">Kargoda</option>
                    <option value="delivered">Tamamlandı</option>
                    <option value="cancelled">İptal Edildi</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Items & Summary */}
          <div className="md:col-span-2 space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Package className="h-4 w-4" />
                Sipariş İçeriği
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <Table headers={['Ürün', 'Miktar', 'Birim Fiyat', 'Toplam']}>
                  {order.items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary text-sm">{item.productName}</span>
                          <ExternalLink className="h-3 w-3 text-slate-300 cursor-pointer hover:text-accent" />
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{item.quantity} {item.unit}</TableCell>
                      <TableCell className="text-sm">{formatPrice(item.unitPrice)}</TableCell>
                      <TableCell className="font-bold text-sm">{formatPrice(item.unitPrice * item.quantity)}</TableCell>
                    </TableRow>
                  ))}
                </Table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Yönetici Notu
                </h3>
                <textarea 
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent focus:outline-none transition-all min-h-[100px] text-sm"
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Sadece yöneticilerin görebileceği notlar..."
                />
              </div>

              <div className="bg-primary text-white p-6 rounded-2xl space-y-4 shadow-lg shadow-primary/20">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-white/60">
                    <span>Ara Toplam</span>
                    <span>{formatPrice(order.totalAmount / 1.2)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-white/60">
                    <span>KDV (%20)</span>
                    <span>{formatPrice(order.totalAmount - (order.totalAmount / 1.2))}</span>
                  </div>
                  <div className="h-px bg-white/10 my-2"></div>
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-medium">Genel Toplam</span>
                    <span className="text-2xl font-display font-bold">{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center pt-6 border-t border-slate-200">
          <Button variant="outline" onClick={handlePrint} className="flex items-center gap-2">
            <Printer className="h-4 w-4" />
            Yazdır
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose}>Kapat</Button>
            <Button onClick={handleSave}>Değişiklikleri Kaydet</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default Orders;
