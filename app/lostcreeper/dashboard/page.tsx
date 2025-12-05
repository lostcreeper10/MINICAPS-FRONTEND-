'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import adminApi, { setAdminAuthToken } from '@/lib/adminApi';
import { getAdminToken, removeAdminToken } from '@/lib/auth';
import { Package, ShoppingCart, Users, TrendingUp, Plus, Edit, Trash2, X } from 'lucide-react';

interface Stats {
  productCount: number;
  orderCount: number;
  userCount: number;
  pendingOrders: number;
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: string;
  image: string;
  stock: number;
  isActive: boolean;
  category: { name: string };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  trackingNumber: string | null;
  totalAmount: string;
  user: { email: string };
  createdAt: string;
}

interface User {
  id: string;
  email: string;
  name: string | null;
  isBlocked: boolean;
  createdAt: string;
}

interface ProductForm {
  name: string;
  description: string;
  price: string;
  image: string;
  stock: number;
  categoryName: string;
  isActive: boolean;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [buyers, setBuyers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState<ProductForm>({
    name: '',
    description: '',
    price: '',
    image: '',
    stock: 0,
    categoryName: '',
    isActive: true,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [orderDrafts, setOrderDrafts] = useState<Record<string, { status: string; trackingNumber: string }>>({});

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      router.replace('/lostcreeper');
      return;
    }
    setAdminAuthToken(token);

    const load = async () => {
      try {
        const [overview, productList, orderList, buyerList] = await Promise.all([
          adminApi.get('/api/admin/overview'),
          adminApi.get('/api/admin/products'),
          adminApi.get('/api/admin/orders'),
          adminApi.get('/api/admin/users'),
        ]);
        setStats(overview.data.data);
        setProducts(productList.data.data || []);
        const fetchedOrders = orderList.data.data || [];
        setOrders(fetchedOrders);
        setOrderDrafts(
          fetchedOrders.reduce(
            (acc: Record<string, { status: string; trackingNumber: string }>, order: Order) => {
              acc[order.id] = { status: order.status, trackingNumber: order.trackingNumber || '' };
              return acc;
            },
            {}
          )
        );
        setBuyers(buyerList.data.data || []);
      } catch (err) {
        removeAdminToken();
        router.replace('/lostcreeper');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router]);

  const refreshProducts = async () => {
    try {
      const res = await adminApi.get('/api/admin/products');
      setProducts(res.data.data || []);
    } catch (err) {
      setError('Failed to refresh products');
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate required fields
    if (!form.name || !form.price || !form.image) {
      setError('Please fill in all required fields (Name, Price, Image URL)');
      return;
    }

    // Validate price is a positive number
    if (isNaN(Number(form.price)) || Number(form.price) <= 0) {
      setError('Price must be a positive number');
      return;
    }

    try {
      if (editingId) {
        await adminApi.put(`/api/admin/products/${editingId}`, form);
        setSuccess('Product updated successfully!');
      } else {
        await adminApi.post('/api/admin/products', form);
        setSuccess('Product created successfully!');
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
      
      setShowProductForm(false);
      setEditingId(null);
      setForm({
        name: '',
        description: '',
        price: '',
        image: '',
        stock: 0,
        categoryName: '',
        isActive: true,
      });
      refreshProducts();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleEdit = (product: Product) => {
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      image: product.image,
      stock: product.stock,
      categoryName: product.category.name,
      isActive: product.isActive,
    });
    setEditingId(product.id);
    setShowProductForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
    try {
      await adminApi.delete(`/api/admin/products/${id}`);
      setSuccess('Product deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
      refreshProducts();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const handleOrderUpdate = async (orderId: string) => {
    const draft = orderDrafts[orderId];
    if (!draft) return;

    try {
      await adminApi.patch(`/api/admin/orders/${orderId}/status`, draft);
      setSuccess('Order updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
      const res = await adminApi.get('/api/admin/orders');
      setOrders(res.data.data || []);
      setOrderDrafts((prev) => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update order');
    }
  };

  const handleBlockUser = async (userId: string, isBlocked: boolean) => {
    try {
      await adminApi.patch(`/api/admin/users/${userId}/block`, { isBlocked, reason: isBlocked ? 'Blocked by admin' : '' });
      setSuccess(`User ${isBlocked ? 'blocked' : 'unblocked'} successfully!`);
      setTimeout(() => setSuccess(''), 3000);
      const res = await adminApi.get('/api/admin/users');
      setBuyers(res.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-5xl font-black tracking-widest text-white">CREEPER</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-light tracking-widest">CREEPER ADMIN</h1>
          <button
            onClick={() => {
              removeAdminToken();
              router.push('/lostcreeper');
            }}
            className="text-sm text-red-600 hover:text-red-800"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-600 rounded-md text-sm">{error}</div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-green-50 text-green-600 rounded-md text-sm">{success}</div>
        )}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Products</p>
                  <p className="text-3xl font-semibold">{stats.productCount}</p>
                </div>
                <Package className="w-8 h-8 text-gray-400" />
              </div>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Orders</p>
                  <p className="text-3xl font-semibold">{stats.orderCount}</p>
                </div>
                <ShoppingCart className="w-8 h-8 text-gray-400" />
              </div>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Users</p>
                  <p className="text-3xl font-semibold">{stats.userCount}</p>
                </div>
                <Users className="w-8 h-8 text-gray-400" />
              </div>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-3xl font-semibold">{stats.pendingOrders}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-gray-400" />
              </div>
            </div>
          </div>
        )}

        {/* Products Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">Products</h2>
            <button
              onClick={() => {
                setShowProductForm(true);
                setEditingId(null);
                setForm({
                  name: '',
                  description: '',
                  price: '',
                  image: '',
                  stock: 0,
                  categoryName: '',
                  isActive: true,
                });
              }}
              className="flex items-center space-x-2 bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Name</th>
                  <th className="text-left py-3 px-4">Price</th>
                  <th className="text-left py-3 px-4">Stock</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-500">
                      No products found. Click "Add Product" to create your first product.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          {product.image && (
                            <img src={product.image} alt={product.name} className="w-10 h-10 object-cover rounded" />
                          )}
                          <div>
                            <div className="font-medium">{product.name}</div>
                            {product.category && (
                              <div className="text-xs text-gray-500">{product.category.name}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">${Number(product.price).toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="text-blue-600 hover:text-blue-800"
                            title="Edit product"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Orders Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-6">Orders</h2>
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No orders found.</div>
            ) : (
              orders.map((order) => (
              <div key={order.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="text-sm text-gray-600">{order.user.email}</p>
                    <p className="text-sm text-gray-600">${Number(order.totalAmount).toFixed(2)}</p>
                  </div>
                  <div className="flex space-x-2">
                    <select
                      value={orderDrafts[order.id]?.status || order.status}
                      onChange={(e) =>
                        setOrderDrafts((prev) => ({
                          ...prev,
                          [order.id]: { ...prev[order.id], status: e.target.value, trackingNumber: prev[order.id]?.trackingNumber || '' },
                        }))
                      }
                      className="border rounded px-2 py-1 text-sm"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="PAID">Paid</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERING">Delivering</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                      <option value="REFUNDED">Refunded</option>
                    </select>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Tracking number"
                    value={orderDrafts[order.id]?.trackingNumber || order.trackingNumber || ''}
                    onChange={(e) =>
                      setOrderDrafts((prev) => ({
                        ...prev,
                        [order.id]: { ...prev[order.id], trackingNumber: e.target.value, status: prev[order.id]?.status || order.status },
                      }))
                    }
                    className="flex-1 border rounded px-3 py-2 text-sm"
                  />
                  <button
                    onClick={() => handleOrderUpdate(order.id)}
                    className="bg-black text-white px-4 py-2 rounded text-sm hover:bg-gray-800"
                  >
                    Update
                  </button>
                </div>
              </div>
              ))
            )}
          </div>
        </div>

        {/* Users Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-semibold mb-6">Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-left py-3 px-4">Name</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {buyers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  buyers.map((user) => (
                    <tr key={user.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">{user.email}</td>
                      <td className="py-3 px-4">{user.name || '—'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs ${user.isBlocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                          {user.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleBlockUser(user.id, !user.isBlocked)}
                          className={`px-3 py-1 rounded text-sm hover:opacity-80 transition ${user.isBlocked ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}
                        >
                          {user.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Product Form Modal */}
      {showProductForm && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowProductForm(false);
              setEditingId(null);
            }
          }}
        >
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-semibold">{editingId ? 'Edit Product' : 'Add Product'}</h3>
              <button onClick={() => setShowProductForm(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full px-4 py-2 border rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                    className="w-full px-4 py-2 border rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Stock</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Image URL *</label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  required
                  className="w-full px-4 py-2 border rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <input
                  type="text"
                  value={form.categoryName}
                  onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                  className="w-full px-4 py-2 border rounded-md"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="isActive" className="text-sm font-medium">
                  Active
                </label>
              </div>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="flex-1 border border-gray-300 py-2 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-black text-white py-2 rounded-md hover:bg-gray-800"
                >
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


