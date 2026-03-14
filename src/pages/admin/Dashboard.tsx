import { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { useOrderStore } from '../../store/orderStore';
import { useProductStore } from '../../store/productStore';
import { useCustomerStore } from '../../store/customerStore';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { formatPrice, formatDate, getStatusColor } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const orders = useOrderStore((state) => state.orders);
  const products = useProductStore((state) => state.products);
  const customers = useCustomerStore((state) => state.customers);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => o.status !== 'cancelled' ? sum + o.totalAmount : sum, 0);
    const lowStockCount = products.filter(p => p.stock < 10 && p.isActive).length;
    const activeCustomers = customers.filter(c => c.isActive).length;

    return [
      {
        label: 'Toplam Gelir',
        value: formatPrice(totalRevenue),
        icon: TrendingUp,
        color: 'text-success',
        bg: 'bg-success/10',
        trend: '+12.5%',
        isUp: true
      },
      {
        label: 'Toplam Sipariş',
        value: orders.length,
        icon: ShoppingBag,
        color: 'text-accent',
        bg: 'bg-accent/10',
        trend: '+8.2%',
        isUp: true
      },
      {
        label: 'Aktif Müşteriler',
        value: activeCustomers,
        icon: Users,
        color: 'text-primary',
        bg: 'bg-primary/10',
        trend: '+2.4%',
        isUp: true
      },
      {
        label: 'Kritik Stok',
        value: lowStockCount,
        icon: AlertTriangle,
        color: 'text-warning',
        bg: 'bg-warning/10',
        trend: lowStockCount > 5 ? 'Dikkat' : 'Normal',
        isUp: lowStockCount <= 5,
        onClick: () => navigate('/admin/products?filter=low-stock')
      },
    ];
  }, [orders, products, customers, navigate]);

  // Chart Data
  const lineData = useMemo(() => [
    { name: '01 Mar', orders: 12 },
    { name: '05 Mar', orders: 18 },
    { name: '10 Mar', orders: 15 },
    { name: '15 Mar', orders: 25 },
    { name: '20 Mar', orders: 22 },
    { name: '25 Mar', orders: 30 },
    { name: '30 Mar', orders: 28 },
  ], []);

  const barData = useMemo(() => [
    { name: 'Eki', revenue: 45000 },
    { name: 'Kas', revenue: 52000 },
    { name: 'Ara', revenue: 48000 },
    { name: 'Oca', revenue: 61000 },
    { name: 'Şub', revenue: 55000 },
    { name: 'Mar', revenue: 67000 },
  ], []);

  const pieData = useMemo(() => [
    { name: 'Teslim Edildi', value: orders.filter(o => o.status === 'delivered').length, color: '#059669' },
    { name: 'Beklemede', value: orders.filter(o => o.status === 'pending').length, color: '#D97706' },
    { name: 'Hazırlanıyor', value: orders.filter(o => o.status === 'processing').length, color: '#2563EB' },
    { name: 'Kargoda', value: orders.filter(o => o.status === 'shipped').length, color: '#8B5CF6' },
    { name: 'İptal', value: orders.filter(o => o.status === 'cancelled').length, color: '#E11D48' },
  ], [orders]);

  const topProducts = useMemo(() => [...products]
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, 5)
    .map(p => ({ name: p.name, sales: p.salesCount })), [products]);

  const recentOrders = useMemo(() => orders.slice(0, 10), [orders]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-primary">Yönetici Paneli</h1>
          <p className="text-slate-500">Frimpeks B2B sistemindeki genel durum ve analizler.</p>
        </div>
        <Button onClick={() => window.print()} variant="outline" className="hidden md:flex">
          Rapor Al
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={stat.onClick}
            className={stat.onClick ? 'cursor-pointer' : ''}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.bg}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div className={`flex items-center text-xs font-bold ${stat.isUp ? 'text-success' : 'text-danger'}`}>
                    {stat.isUp ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                    {stat.trend}
                  </div>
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

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Line Chart: Orders per Day */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Sipariş Trendi (Son 30 Gün)</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={lineData}>
                  <defs>
                    <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="orders" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorOrders)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Bar Chart: Revenue per Month */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Aylık Gelir (₺)</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="revenue" fill="#0F1D35" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Donut Chart: Orders by Status */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Sipariş Durum Dağılımı</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 pr-8">
                {pieData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-xs text-slate-600 font-medium">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Horizontal Bar: Top Products */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">En Çok Satan Ürünler</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} width={120} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="sales" fill="#2563EB" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Orders Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-display font-bold text-primary">Son Siparişler</h2>
          <Button variant="ghost" onClick={() => navigate('/admin/orders')} className="text-accent">
            Tüm Siparişleri Yönet
          </Button>
        </div>
        <Table headers={['Müşteri', 'Şirket', 'Ürün Sayısı', 'Toplam', 'Durum', 'Tarih']}>
          {recentOrders.map((order) => (
            <TableRow key={order.id} onClick={() => navigate('/admin/orders')}>
              <TableCell className="font-bold text-primary">{order.customerName}</TableCell>
              <TableCell className="text-slate-500">{order.customerCompany}</TableCell>
              <TableCell>{order.items.length} Kalem</TableCell>
              <TableCell className="font-bold">{formatPrice(order.totalAmount)}</TableCell>
              <TableCell>
                <Badge variant="outline" className={getStatusColor(order.status)}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </Badge>
              </TableCell>
              <TableCell className="text-slate-500 text-xs">{formatDate(order.createdAt)}</TableCell>
            </TableRow>
          ))}
        </Table>
      </div>
    </div>
  );
};

export default Dashboard;
