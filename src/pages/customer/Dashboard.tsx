import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Clock, CreditCard, Calendar, ArrowRight, Package } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useOrderStore } from '../../store/orderStore';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { formatPrice, formatDate, getStatusColor } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const allOrders = useOrderStore((state) => state.orders);
  const orders = useMemo(() => allOrders.filter(o => o.customerId === user?.id), [allOrders, user?.id]);

  const stats = [
    {
      label: 'Toplam Sipariş',
      value: orders.length,
      icon: ShoppingBag,
      color: 'text-accent',
      bg: 'bg-accent/10',
    },
    {
      label: 'Bekleyen Siparişler',
      value: orders.filter(o => o.status === 'pending' || o.status === 'processing').length,
      icon: Clock,
      color: 'text-warning',
      bg: 'bg-warning/10',
    },
    {
      label: 'Toplam Harcama',
      value: formatPrice(orders.reduce((sum, o) => sum + o.totalAmount, 0)),
      icon: CreditCard,
      color: 'text-success',
      bg: 'bg-success/10',
    },
    {
      label: 'Son Sipariş',
      value: orders.length > 0 ? formatDate(orders[0].createdAt).split(' ')[0] : '-',
      icon: Calendar,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
  ];

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-card bg-primary p-8 text-white shadow-lg"
      >
        <div className="relative z-10">
          <h1 className="text-3xl font-display font-bold mb-2">
            Hoş Geldiniz, {user?.name}
          </h1>
          <p className="text-slate-400 max-w-md">
            {user?.company} için güncel sipariş durumlarını ve ürün kataloğunu buradan takip edebilirsiniz.
          </p>
          <div className="mt-6 flex gap-4">
            <Button onClick={() => navigate('/customer/products')} className="bg-accent hover:bg-accent/90">
              Yeni Sipariş Oluştur
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={() => navigate('/customer/orders')} className="border-white/20 text-white hover:bg-white/10">
              Sipariş Takibi
            </Button>
          </div>
        </div>
        {/* Decorative Circles */}
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-accent/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-48 h-48 bg-accent/5 rounded-full blur-3xl"></div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold text-primary">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-display font-bold text-primary">Son Siparişler</h2>
          <Button variant="ghost" onClick={() => navigate('/customer/orders')} className="text-accent">
            Tümünü Gör
          </Button>
        </div>

        {orders.length > 0 ? (
          <Table headers={['Sipariş ID', 'Tarih', 'Durum', 'Toplam', 'İşlem']}>
            {recentOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-bold">{order.id}</TableCell>
                <TableCell>{formatDate(order.createdAt)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={getStatusColor(order.status)}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </TableCell>
                <TableCell className="font-bold">{formatPrice(order.totalAmount)}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/customer/orders')}>
                    Görüntüle
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        ) : (
          <Card className="p-12 flex flex-col items-center justify-center text-center space-y-4 border-dashed">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
              <Package className="h-8 w-8 text-slate-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-primary">Henüz siparişiniz yok</h3>
              <p className="text-slate-500">Ürün kataloğuna göz atarak ilk siparişinizi oluşturun.</p>
            </div>
            <Button onClick={() => navigate('/customer/products')}>Ürünleri İncele</Button>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
