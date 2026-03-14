import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  ArrowUpRight,
  Calendar,
  Filter,
  Download
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useOrderStore } from '../../store/orderStore';
import { useCustomerStore } from '../../store/customerStore';
import { formatPrice } from '../../utils/formatters';

const Analytics = () => {
  const { orders } = useOrderStore();
  const { customers } = useCustomerStore();

  // Calculate stats
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => o.status !== 'cancelled' ? sum + o.totalAmount : sum, 0);
    const totalOrders = orders.length;
    const activeCustomers = customers.filter(c => c.isActive).length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return [
      { label: 'Toplam Ciro', value: formatPrice(totalRevenue), icon: DollarSign, trend: '+12.5%', isPositive: true },
      { label: 'Toplam Sipariş', value: totalOrders, icon: ShoppingBag, trend: '+8.2%', isPositive: true },
      { label: 'Aktif Müşteriler', value: activeCustomers, icon: Users, trend: '+2.4%', isPositive: true },
      { label: 'Ort. Sipariş Değeri', value: formatPrice(avgOrderValue), icon: TrendingUp, trend: '-1.5%', isPositive: false },
    ];
  }, [orders, customers]);

  // Revenue by month data
  const revenueData = useMemo(() => [
    { name: 'Eki', revenue: 45000, orders: 120 },
    { name: 'Kas', revenue: 52000, orders: 145 },
    { name: 'Ara', revenue: 48000, orders: 132 },
    { name: 'Oca', revenue: 61000, orders: 168 },
    { name: 'Şub', revenue: 55000, orders: 154 },
    { name: 'Mar', revenue: 67000, orders: 182 },
  ], []);

  // Category distribution
  const categoryData = useMemo(() => [
    { name: 'Baskı Malzemeleri', value: 45 },
    { name: 'Ambalaj', value: 30 },
    { name: 'Etiket', value: 25 },
  ], []);

  const COLORS = ['#0F172A', '#F27D26', '#64748B'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-primary">Analizler & Raporlar</h1>
          <p className="text-slate-500 mt-1">İşletmenizin performansını detaylı olarak takip edin.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Son 30 Gün
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filtrele
          </Button>
          <Button variant="primary" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Rapor İndir
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <div className={`flex items-center gap-1 text-xs font-bold ${stat.isPositive ? 'text-success' : 'text-danger'}`}>
                  {stat.trend}
                  {stat.isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <h3 className="text-2xl font-bold text-primary mt-1">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Aylık Ciro Performansı</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F27D26" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#F27D26" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickFormatter={(value) => `₺${value/1000}k`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [formatPrice(value), 'Ciro']}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#F27D26" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Orders Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Aylık Sipariş Adetleri</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar 
                  dataKey="orders" 
                  fill="#0F172A" 
                  radius={[4, 4, 0, 0]} 
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Distribution */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Kategori Dağılımı</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Customers */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>En Çok Alım Yapan Müşteriler</CardTitle>
            <Button variant="ghost" size="sm" className="text-accent">
              Tümünü Gör
              <ArrowUpRight className="h-4 w-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[
                { name: 'ABC Tekstil', total: 125000, orders: 42, growth: '+15%' },
                { name: 'XYZ Ambalaj', total: 98000, orders: 35, growth: '+12%' },
                { name: 'Delta Sanayi', total: 84000, orders: 28, growth: '+8%' },
                { name: 'Global Lojistik', total: 72000, orders: 24, growth: '-2%' },
              ].map((customer, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-primary">
                      {customer.name.substring(0, 2)}
                    </div>
                    <div>
                      <p className="font-bold text-primary">{customer.name}</p>
                      <p className="text-xs text-slate-500">{customer.orders} Sipariş</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">{formatPrice(customer.total)}</p>
                    <p className={`text-xs font-bold ${customer.growth.startsWith('+') ? 'text-success' : 'text-danger'}`}>
                      {customer.growth}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
