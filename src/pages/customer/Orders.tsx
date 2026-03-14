import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  Filter, 
  Eye, 
  Package, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XCircle,
  AlertCircle
} from 'lucide-react';
import { useOrderStore } from '../../store/orderStore';
import { useAuth } from '../../hooks/useAuth';
import { Card } from '../../components/ui/Card';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { formatPrice, formatDate, getStatusColor } from '../../utils/formatters';
import OrderDetail from './OrderDetail';
import { Order } from '../../types';

const Orders = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const { user } = useAuth();
  const allOrders = useOrderStore((state) => state.orders);
  const orders = useMemo(() => allOrders.filter(o => o.customerId === user?.id), [allOrders, user?.id]);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = o.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailOpen(true);
  };

  const statuses = ['All', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-primary">Siparişlerim</h1>
          <p className="text-slate-500 mt-1">Toplam {orders.length} siparişiniz bulunmaktadır.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Sipariş ID ile ara..." 
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 pl-3 pr-8 rounded-standard border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent appearance-none min-w-[140px]"
            >
              {statuses.map(s => (
                <option key={s} value={s}>
                  {s === 'All' ? 'Tüm Durumlar' : s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {filteredOrders.length > 0 ? (
        <Table headers={['Sipariş ID', 'Tarih', 'Ürün Sayısı', 'Durum', 'Toplam', 'İşlemler']}>
          {filteredOrders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-bold text-primary">{order.id}</TableCell>
              <TableCell>{formatDate(order.createdAt)}</TableCell>
              <TableCell>{order.items.length} Kalem</TableCell>
              <TableCell>
                <Badge variant="outline" className={getStatusColor(order.status)}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </Badge>
              </TableCell>
              <TableCell className="font-bold">{formatPrice(order.totalAmount)}</TableCell>
              <TableCell>
                <Button variant="ghost" size="sm" onClick={() => handleViewDetails(order)}>
                  <Eye className="h-4 w-4 mr-2" />
                  Detaylar
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      ) : (
        <Card className="p-20 flex flex-col items-center justify-center text-center space-y-4 border-dashed">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
            <AlertCircle className="h-10 w-10 text-slate-300" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-primary">Sipariş bulunamadı</h3>
            <p className="text-slate-500">Arama veya filtre kriterlerinizi değiştirmeyi deneyin.</p>
          </div>
        </Card>
      )}

      {/* Order Detail Modal */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`Sipariş Detayı: ${selectedOrder?.id}`}
        size="xl"
      >
        {selectedOrder && (
          <OrderDetail 
            order={selectedOrder} 
            onClose={() => setIsDetailOpen(false)} 
          />
        )}
      </Modal>
    </div>
  );
};

export default Orders;
