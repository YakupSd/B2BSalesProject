import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  ShoppingCart, 
  Plus, 
  Minus, 
  X, 
  ShoppingBag, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useProductStore } from '../../store/productStore';
import { useCartStore } from '../../store/cartStore';
import { useOrderStore } from '../../store/orderStore';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatPrice } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';
import { Product, CartItem } from '../../types';

const Products = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const { products, decrementStock } = useProductStore();
  const { items: cartItems, addItem, removeItem, updateQuantity, clearCart, totalPrice } = useCartStore();
  const { addOrder } = useOrderStore();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const categories = ['All', 'Baskı Malzemeleri', 'Ambalaj', 'Etiket'];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                            p.sku.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'All' || p.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  const handleQuantityChange = (productId: string, delta: number, stock: number) => {
    const current = quantities[productId] || 1;
    const next = Math.max(1, Math.min(stock, current + delta));
    setQuantities(prev => ({ ...prev, [productId]: next }));
  };

  const handleAddToCart = (product: Product) => {
    const qty = quantities[product.id] || 1;
    addItem({
      productId: product.id,
      productName: product.name,
      quantity: qty,
      unitPrice: product.price,
      unit: product.unit
    });
    toast.success(`${product.name} sepete eklendi.`);
    // Reset quantity for this product
    setQuantities(prev => ({ ...prev, [product.id]: 1 }));
  };

  const handlePlaceOrder = () => {
    if (!user) return;

    const newOrder = {
      id: `ORD-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      customerId: user.id,
      customerName: user.name,
      customerCompany: user.company,
      items: cartItems.map(item => ({
        ...item,
        subtotal: item.quantity * item.unitPrice
      })),
      status: 'pending' as const,
      totalAmount: totalPrice(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Update stores
    addOrder(newOrder);
    cartItems.forEach(item => decrementStock(item.productId, item.quantity));
    clearCart();
    
    setIsConfirmModalOpen(false);
    setIsCartOpen(false);
    toast.success(`Siparişiniz oluşturuldu: ${newOrder.id}`);
    navigate('/customer/orders');
  };

  const Skeleton = () => (
    <div className="animate-pulse space-y-4">
      <div className="bg-slate-200 h-48 rounded-card"></div>
      <div className="space-y-2">
        <div className="bg-slate-200 h-4 w-3/4 rounded"></div>
        <div className="bg-slate-200 h-4 w-1/2 rounded"></div>
      </div>
      <div className="bg-slate-200 h-10 rounded-standard"></div>
    </div>
  );

  return (
    <div className="space-y-8 relative">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div className="flex-1 w-full max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Ürün adı veya SKU ile ara..." 
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                category === cat 
                  ? 'bg-white text-primary shadow-sm' 
                  : 'text-slate-500 hover:text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} />)
        ) : filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -5 }}
              className="group"
            >
              <Card className="h-full flex flex-col overflow-hidden transition-shadow hover:shadow-md">
                <div className="relative h-48 bg-slate-100 flex items-center justify-center">
                  <img 
                    src={product.images[0]} 
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <Badge className="absolute top-3 right-3 bg-primary/80 backdrop-blur-md border-none">
                    {product.sku}
                  </Badge>
                  {product.stock === 0 && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
                      <Badge variant="danger" className="text-sm px-4 py-1">Stokta Yok</Badge>
                    </div>
                  )}
                </div>
                <CardContent className="p-5 flex-1 flex flex-col">
                  <div className="mb-2">
                    <span className="text-xs font-bold text-accent uppercase tracking-wider">{product.category}</span>
                    <h3 className="text-lg font-display font-bold text-primary line-clamp-1">{product.name}</h3>
                  </div>
                  <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">
                    {product.description}
                  </p>
                  
                  <div className="flex items-end justify-between mb-4">
                    <div>
                      <p className="text-xs text-slate-400">Birim Fiyat</p>
                      <p className="text-xl font-bold text-primary">
                        {formatPrice(product.price)} <span className="text-xs font-normal text-slate-500">/ {product.unit}</span>
                      </p>
                    </div>
                    <Badge variant={product.stock > 0 ? 'success' : 'danger'} className="mb-1">
                      {product.stock > 0 ? `Stok: ${product.stock}` : 'Tükendi'}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-slate-200 rounded-standard overflow-hidden">
                        <button 
                          onClick={() => handleQuantityChange(product.id, -1, product.stock)}
                          disabled={product.stock === 0}
                          className="p-2 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input 
                          type="number" 
                          value={quantities[product.id] || 1}
                          readOnly
                          className="w-12 text-center text-sm font-bold focus:outline-none"
                        />
                        <button 
                          onClick={() => handleQuantityChange(product.id, 1, product.stock)}
                          disabled={product.stock === 0}
                          className="p-2 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <Button 
                        className="flex-1" 
                        disabled={product.stock === 0}
                        onClick={() => handleAddToCart(product)}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Ekle
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
              <Search className="h-10 w-10 text-slate-300" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-primary">Ürün bulunamadı</h3>
              <p className="text-slate-500">Arama kriterlerinizi değiştirmeyi deneyin.</p>
            </div>
          </div>
        )}
      </div>

      {/* Cart Sidebar Toggle (Floating) */}
      <Button
        onClick={() => setIsCartOpen(true)}
        className="fixed bottom-8 right-8 h-14 w-14 rounded-full shadow-2xl z-40 lg:hidden"
      >
        <div className="relative">
          <ShoppingCart className="h-6 w-6" />
          {cartItems.length > 0 && (
            <span className="absolute -top-2 -right-2 h-5 w-5 bg-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
              {cartItems.length}
            </span>
          )}
        </div>
      </Button>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-primary/40 backdrop-blur-sm z-[50]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-surface shadow-2xl z-[60] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="h-6 w-6 text-accent" />
                  <h2 className="text-xl font-display font-bold">Sepetim</h2>
                  <Badge variant="secondary">{cartItems.length} Ürün</Badge>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsCartOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cartItems.length > 0 ? (
                  cartItems.map((item) => (
                    <div key={item.productId} className="flex gap-4 p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                      <div className="w-16 h-16 bg-slate-100 rounded-lg flex-shrink-0">
                        <img 
                          src={`https://picsum.photos/seed/${item.productId}/100/100`} 
                          alt={item.productName}
                          className="w-full h-full object-cover rounded-lg"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-primary truncate">{item.productName}</h4>
                        <p className="text-xs text-slate-500">{formatPrice(item.unitPrice)} / {item.unit}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden scale-90 origin-left">
                            <button 
                              onClick={() => updateQuantity(item.productId, Math.max(1, item.quantity - 1))}
                              className="p-1 hover:bg-slate-50"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="p-1 hover:bg-slate-50"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <button 
                            onClick={() => removeItem(item.productId)}
                            className="text-xs text-danger hover:underline font-medium"
                          >
                            Kaldır
                          </button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{formatPrice(item.quantity * item.unitPrice)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                    <ShoppingBag className="h-16 w-16 text-slate-300" />
                    <div>
                      <h3 className="text-lg font-bold">Sepetiniz boş</h3>
                      <p className="text-sm">Ürünleri inceleyip sepetinize ekleyebilirsiniz.</p>
                    </div>
                  </div>
                )}
              </div>

              {cartItems.length > 0 && (
                <div className="p-6 border-t border-slate-100 bg-slate-50/50 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-slate-500">
                      <span>Ara Toplam</span>
                      <span>{formatPrice(totalPrice())}</span>
                    </div>
                    <div className="flex justify-between text-sm text-slate-500">
                      <span>KDV (%20)</span>
                      <span>{formatPrice(totalPrice() * 0.2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-primary pt-2 border-t border-slate-200">
                      <span>Genel Toplam</span>
                      <span>{formatPrice(totalPrice() * 1.2)}</span>
                    </div>
                  </div>
                  <Button className="w-full h-12 text-lg" onClick={() => setIsConfirmModalOpen(true)}>
                    Siparişi Tamamla
                  </Button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Confirm Order Modal */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        title="Siparişi Onayla"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsConfirmModalOpen(false)}>Vazgeç</Button>
            <Button onClick={handlePlaceOrder}>Siparişi Ver</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-accent/5 rounded-xl border border-accent/10">
            <CheckCircle2 className="h-6 w-6 text-accent" />
            <p className="text-sm text-primary">
              Siparişiniz oluşturulduktan sonra onay sürecine girecektir. Toplam tutar <strong>{formatPrice(totalPrice() * 1.2)}</strong> olarak cari hesabınıza yansıtılacaktır.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-bold text-sm text-slate-500 uppercase tracking-wider">Teslimat Bilgileri</h4>
            <div className="p-4 rounded-xl border border-slate-100 text-sm space-y-1">
              <p className="font-bold">{user?.company}</p>
              <p>{user?.name}</p>
              <p>{user?.phone}</p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Products;
