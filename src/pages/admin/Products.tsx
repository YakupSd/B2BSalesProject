import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Plus, 
  Filter, 
  Edit2, 
  Trash2, 
  MoreVertical,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw
} from 'lucide-react';
import { useProductStore } from '../../store/productStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent } from '../../components/ui/Card';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../hooks/useToast';
import { formatPrice } from '../../utils/formatters';
import { Product } from '../../types';

const Products = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useProductStore();
  const toast = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            p.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || 
                            (statusFilter === 'Active' ? p.isActive : !p.isActive);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, searchTerm, categoryFilter, statusFilter]);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleOpenDeleteModal = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete.id);
      toast.success('Ürün başarıyla silindi (pasife alındı).');
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  const categories = ['All', 'Baskı Malzemeleri', 'Ambalaj', 'Etiket'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-primary">Ürün Yönetimi</h1>
          <p className="text-slate-500">Katalogdaki ürünleri ekleyin, düzenleyin veya stok durumlarını yönetin.</p>
        </div>
        <Button onClick={handleOpenAddModal} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Yeni Ürün Ekle
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Ürün adı veya SKU ile ara..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-500">Kategori:</span>
                <select 
                  className="bg-slate-100 border-none text-sm rounded-lg focus:ring-2 focus:ring-accent p-2"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'Tümü' : c}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-500">Durum:</span>
                <select 
                  className="bg-slate-100 border-none text-sm rounded-lg focus:ring-2 focus:ring-accent p-2"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">Tümü</option>
                  <option value="Active">Aktif</option>
                  <option value="Passive">Pasif</option>
                </select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <div className="bg-surface rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <Table headers={['SKU', 'Ürün Adı', 'Kategori', 'Fiyat', 'Stok', 'Durum', 'Satış', 'İşlemler']}>
          {filteredProducts.map((product) => {
            const isLowStock = product.stock < 10 && product.stock > 0;
            const isOutOfStock = product.stock === 0;
            
            return (
              <TableRow 
                key={product.id}
                className={isOutOfStock ? 'bg-danger/5' : isLowStock ? 'bg-warning/5' : ''}
              >
                <TableCell className="font-mono text-xs font-bold text-slate-500">{product.sku}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400`}>
                      IMG
                    </div>
                    <span className="font-bold text-primary">{product.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-[10px]">{product.category}</Badge>
                </TableCell>
                <TableCell className="font-bold">{formatPrice(product.price)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${isOutOfStock ? 'text-danger' : isLowStock ? 'text-warning' : 'text-success'}`}>
                      {product.stock}
                    </span>
                    <span className="text-xs text-slate-400">{product.unit}</span>
                    {isOutOfStock && <AlertTriangle className="h-3 w-3 text-danger" />}
                    {isLowStock && <AlertTriangle className="h-3 w-3 text-warning" />}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={product.isActive ? 'success' : 'outline'}>
                    {product.isActive ? 'Aktif' : 'Pasif'}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-500 font-medium">{product.salesCount}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-accent hover:bg-accent/10"
                      onClick={() => handleOpenEditModal(product)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-danger hover:bg-danger/10"
                      onClick={() => handleOpenDeleteModal(product)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </Table>
        {filteredProducts.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-primary">Ürün bulunamadı</h3>
            <p className="text-slate-500">Arama kriterlerinize uygun ürün bulunmamaktadır.</p>
          </div>
        )}
      </div>

      {/* Product Add/Edit Modal */}
      <ProductModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        product={editingProduct}
        onSave={(data) => {
          if (editingProduct) {
            updateProduct(editingProduct.id, data);
            toast.success('Ürün başarıyla güncellendi.');
          } else {
            addProduct({
              ...data,
              id: Math.random().toString(36).substring(2, 9),
              salesCount: 0,
              isActive: true,
              images: ['https://picsum.photos/seed/product/400/400'],
              createdAt: new Date().toISOString()
            } as Product);
            toast.success('Yeni ürün başarıyla eklendi.');
          }
          setIsModalOpen(false);
        }}
      />

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)}
        title="Ürünü Sil"
      >
        <div className="space-y-4">
          <div className="p-4 bg-danger/10 rounded-xl flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-danger flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-danger">Dikkat: Bu işlem geri alınamaz!</p>
              <p className="text-xs text-danger/80 mt-1">
                "{productToDelete?.name}" isimli ürünü silmek istediğinize emin misiniz? 
                Bu ürün artık katalogda görünmeyecek ancak geçmiş siparişlerde referans olarak kalacaktır.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Vazgeç</Button>
            <Button variant="danger" onClick={handleDelete}>Evet, Sil</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onSave: (data: Partial<Product>) => void;
}

const ProductModal = ({ isOpen, onClose, product, onSave }: ProductModalProps) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    sku: '',
    category: 'Baskı Malzemeleri',
    description: '',
    price: 0,
    stock: 0,
    unit: 'Adet',
    isActive: true
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useMemo(() => {
    if (product) {
      setFormData(product);
    } else {
      setFormData({
        name: '',
        sku: '',
        category: 'Baskı Malzemeleri',
        description: '',
        price: 0,
        stock: 0,
        unit: 'Adet',
        isActive: true
      });
    }
    setErrors({});
  }, [product, isOpen]);

  const generateSKU = () => {
    const prefix = formData.category?.substring(0, 2).toUpperCase() || 'PR';
    const random = Math.floor(1000 + Math.random() * 9000);
    setFormData(prev => ({ ...prev, sku: `${prefix}-${random}` }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Ürün adı zorunludur';
    if (!formData.sku) newErrors.sku = 'SKU zorunludur';
    if (!formData.price || formData.price <= 0) newErrors.price = 'Geçerli bir fiyat giriniz';
    if (formData.stock === undefined || formData.stock < 0) newErrors.stock = 'Geçerli bir stok giriniz';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={product ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-medium text-slate-700">Ürün Adı</label>
            <Input 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              error={errors.name}
              placeholder="Örn: Frimpeks Parlak Selefon"
            />
          </div>
          
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">SKU (Stok Kodu)</label>
            <div className="flex gap-2">
              <Input 
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                error={errors.sku}
                placeholder="Örn: BA-1024"
                className="flex-1"
              />
              <Button type="button" variant="outline" size="icon" onClick={generateSKU} title="SKU Oluştur">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Kategori</label>
            <select 
              className="w-full h-10 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent focus:outline-none transition-all"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
            >
              <option value="Baskı Malzemeleri">Baskı Malzemeleri</option>
              <option value="Ambalaj">Ambalaj</option>
              <option value="Etiket">Etiket</option>
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-medium text-slate-700">Açıklama</label>
            <textarea 
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent focus:outline-none transition-all min-h-[100px]"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Ürün detaylarını buraya yazın..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Birim Fiyat (₺)</label>
            <Input 
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              error={errors.price}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Stok Miktarı</label>
            <div className="flex gap-2">
              <Input 
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                error={errors.stock}
                className="flex-1"
              />
              <select 
                className="w-24 h-10 px-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-accent focus:outline-none transition-all"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value as any })}
              >
                <option value="Adet">Adet</option>
                <option value="Kg">Kg</option>
                <option value="Metre">Metre</option>
                <option value="Rulo">Rulo</option>
                <option value="Kutu">Kutu</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2 flex items-center gap-3 pt-2">
            <button 
              type="button"
              onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${formData.isActive ? 'bg-success' : 'bg-slate-300'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className="text-sm font-medium text-slate-700">
              Ürün Satışa Açık (Aktif)
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6">
          <Button type="button" variant="outline" onClick={onClose}>İptal</Button>
          <Button type="submit">Kaydet</Button>
        </div>
      </form>
    </Modal>
  );
};

export default Products;
