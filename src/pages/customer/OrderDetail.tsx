import React from 'react';
import { motion } from 'motion/react';
import { 
  Clock, 
  Settings, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  Package, 
  FileText,
  MapPin,
  AlertTriangle
} from 'lucide-react';
import { Order } from '../../types';
import { formatPrice, formatDate, getStatusColor } from '../../utils/formatters';
import { Badge } from '../../components/ui/Badge';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { useOrderStore } from '../../store/orderStore';
import { useToast } from '../../hooks/useToast';

interface OrderDetailProps {
  order: Order;
  onClose: () => void;
}

const OrderDetail = ({ order, onClose }: OrderDetailProps) => {
  const { cancelOrder } = useOrderStore();
  const toast = useToast();

  const steps = [
    { id: 'pending', label: 'Beklemede', icon: Clock },
    { id: 'processing', label: 'Hazırlanıyor', icon: Settings },
    { id: 'shipped', label: 'Kargoda', icon: Truck },
    { id: 'delivered', label: 'Teslim Edildi', icon: CheckCircle2 },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === order.status);
  const isCancelled = order.status === 'cancelled';

  const handleCancel = () => {
    if (window.confirm('Bu siparişi iptal etmek istediğinize emin misiniz?')) {
      cancelOrder(order.id);
      toast.success('Sipariş iptal edildi.');
      onClose();
    }
  };

  return (
    <div className="space-y-8">
      {/* Status Stepper */}
      {!isCancelled ? (
        <div className="relative flex justify-between items-center px-4">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-100 -translate-y-1/2 z-0" />
          <div 
            className="absolute top-1/2 left-0 h-0.5 bg-accent -translate-y-1/2 z-0 transition-all duration-500" 
            style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
          />
          {steps.map((step, index) => {
            const isActive = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            return (
              <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
                <div 
                  className={`h-10 w-10 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${
                    isCurrent 
                      ? 'bg-accent border-accent text-white scale-110 shadow-lg' 
                      : isActive 
                        ? 'bg-accent border-accent text-white' 
                        : 'bg-white border-slate-100 text-slate-300'
                  }`}
                >
                  <step.icon className="h-5 w-5" />
                </div>
                <span className={`text-xs font-bold whitespace-nowrap ${isActive ? 'text-primary' : 'text-slate-400'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 bg-danger/5 border border-danger/10 rounded-xl flex items-center gap-3 text-danger">
          <XCircle className="h-6 w-6" />
          <p className="font-bold">Bu sipariş iptal edilmiştir.</p>
        </div>
      )}

      {/* Order Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl border border-slate-100 space-y-4">
          <div className="flex items-center gap-2 text-slate-500">
            <FileText className="h-4 w-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider">Sipariş Bilgileri</h4>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Sipariş Tarihi:</span>
              <span className="font-medium">{formatDate(order.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Durum:</span>
              <Badge variant="outline" className={getStatusColor(order.status)}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </Badge>
            </div>
            {order.trackingNumber && (
              <div className="flex justify-between">
                <span className="text-slate-500">Takip No:</span>
                <span className="font-bold text-accent">{order.trackingNumber}</span>
              </div>
            )}
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-100 space-y-4">
          <div className="flex items-center gap-2 text-slate-500">
            <MapPin className="h-4 w-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider">Teslimat Adresi</h4>
          </div>
          <div className="space-y-1 text-sm">
            <p className="font-bold text-primary">{order.customerCompany}</p>
            <p className="text-slate-600">{order.customerName}</p>
            <p className="text-slate-500">Merkez Mah. Sanayi Cad. No:45, İstanbul</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="space-y-4">
        <h4 className="text-sm font-bold text-primary flex items-center gap-2">
          <Package className="h-4 w-4" />
          Sipariş İçeriği
        </h4>
        <Table headers={['Ürün', 'Miktar', 'Birim Fiyat', 'Toplam']}>
          {order.items.map((item, i) => (
            <TableRow key={i}>
              <TableCell className="font-medium text-primary">{item.productName}</TableCell>
              <TableCell>{item.quantity} {item.unit}</TableCell>
              <TableCell>{formatPrice(item.unitPrice)}</TableCell>
              <TableCell className="font-bold">{formatPrice(item.subtotal)}</TableCell>
            </TableRow>
          ))}
        </Table>
      </div>

      {/* Totals & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pt-4 border-t border-slate-100">
        <div className="flex-1 max-w-md">
          {order.note && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">Sipariş Notu</p>
              <p className="text-sm text-slate-600 italic">"{order.note}"</p>
            </div>
          )}
        </div>
        <div className="w-full md:w-64 space-y-2">
          <div className="flex justify-between text-sm text-slate-500">
            <span>Ara Toplam</span>
            <span>{formatPrice(order.totalAmount / 1.2)}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-500">
            <span>KDV (%20)</span>
            <span>{formatPrice(order.totalAmount - (order.totalAmount / 1.2))}</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-primary pt-2 border-t border-slate-200">
            <span>Genel Toplam</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>
          
          {order.status === 'pending' && (
            <div className="pt-4">
              <Button 
                variant="outline" 
                className="w-full border-danger text-danger hover:bg-danger/5"
                onClick={handleCancel}
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Siparişi İptal Et
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
