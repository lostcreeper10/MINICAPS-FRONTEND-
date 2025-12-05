'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import api, { setAuthToken } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { ShoppingBag, ShoppingCart } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: string;
  image: string;
  stock: number;
  category: { name: string };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  trackingNumber: string | null;
  totalAmount: string;
  createdAt: string;
  items: Array<{
    name: string;
    image: string;
    price: string;
    quantity: number;
  }>;
}

interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isOnboarded: boolean;
}

export default function Dashboard() {
  const router = useRouter();
  const productsRef = useRef<HTMLElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cartItemCount, setCartItemCount] = useState(0);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/auth/login');
      return;
    }

    setAuthToken(token);

    const load = async () => {
      try {
        const me = await api.get('/api/auth/me');
        const profile = me.data.data;

        if (!profile.isOnboarded) {
          router.replace('/auth/onboarding');
          return;
        }

        setUser(profile);
        setShippingName([profile.firstName, profile.lastName].filter(Boolean).join(' ').trim());
        setShippingPhone(profile.phone || '');
        setShippingAddress(profile.address || '');

        // FIXED: Correct endpoints
        const [productsRes, ordersRes, cartRes] = await Promise.all([
          api.get('/api/products'),     // ← Correct: /api/products
          api.get('/api/orders'),       // ← Correct: /api/orders
          api.get('/api/cart').catch(() => ({ data: { data: { items: [] } } })), // Cart might not exist yet
        ]);

        setProducts(productsRes.data.data || []);
        setOrders(ordersRes.data.data || []);
        setCartItemCount(cartRes.data.data?.items?.length || 0);
      } catch (err: any) {
        console.error('Dashboard load failed:', err);
        if (err.response?.status === 401) {
          router.replace('/auth/login');
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router]);

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const startCheckout = (product: Product) => {
    setSelectedProduct(product);
    setQuantity(1);
    setError('');
  };

  const addToCart = async (product: Product) => {
    setAddingToCart(product.id);
    setError('');
    setSuccess('');

    try {
      await api.post('/api/cart/items', {
        productId: product.id,
        quantity: 1,
      });

      // Refresh cart count
      const cartRes = await api.get('/api/cart');
      setCartItemCount(cartRes.data.data?.items?.length || 0);
      
      setSuccess(`${product.name} added to cart!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingToCart(null);
    }
  };

  const placeOrder = async () => {
    if (!selectedProduct) return;
    if (!shippingName || !shippingPhone || !shippingAddress) {
      setError('Complete your shipping details');
      return;
    }

    setPlacingOrder(true);
    setError('');

    try {
      await api.post('/api/orders', {
        items: [{ productId: selectedProduct.id, quantity }],
        shippingName,
        shippingPhone,
        shippingAddress,
      });

      const refreshed = await api.get('/api/orders');
      setOrders(refreshed.data.data || []);
      setSelectedProduct(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-5xl font-black tracking-widest text-white">CREEPER</div>
      </div>
    );
  }

  return (
    <DashboardLayout onScrollToProducts={scrollToProducts} cartItemCount={cartItemCount}>
      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-24">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-6xl md:text-7xl font-light tracking-widest mb-6">CREEPER</h1>
          <p className="text-xl text-gray-300 mb-8 font-light">
            Welcome back, {user.firstName || user.email}
          </p>
          <button
            onClick={scrollToProducts}
            className="bg-white text-black px-10 py-3 text-sm tracking-widest hover:bg-gray-200 transition flex items-center space-x-3 mx-auto"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>SHOP NOW</span>
          </button>
        </div>
      </section>

      {/* Products */}
      <section ref={productsRef} className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-light tracking-widest text-center mb-16">PRODUCTS</h2>
          {success && (
            <div className="mb-6 p-4 bg-green-50 text-green-600 rounded-md text-sm text-center">
              {success}
            </div>
          )}
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-md text-sm text-center">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg overflow-hidden shadow-sm">
                <div className="aspect-square bg-gray-100 flex items-center justify-center">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-medium mb-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-2">{product.category.name}</p>
                  <p className="text-lg font-semibold mb-4">
                    ${Number(product.price).toFixed(2)}
                  </p>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => addToCart(product)}
                      disabled={addingToCart === product.id || product.stock === 0}
                      className="flex-1 bg-gray-800 text-white py-2 text-sm hover:bg-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1"
                    >
                      {addingToCart === product.id ? (
                        <>
                          <span className="animate-spin">⏳</span>
                          <span>Adding...</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => startCheckout(product)}
                      disabled={product.stock === 0}
                      className="flex-1 bg-black text-white py-2 text-sm hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Buy Now
                    </button>
                  </div>
                  {product.stock === 0 && (
                    <p className="text-xs text-red-600 mt-2 text-center">Out of stock</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Orders */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-light tracking-widest mb-16">YOUR ORDERS</h2>
          {orders.length === 0 ? (
            <p className="text-gray-600 text-center">No orders yet.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="border rounded-lg p-6 bg-gray-50">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-sm text-gray-500 uppercase tracking-wide">Order</p>
                      <p className="font-semibold text-lg">{order.orderNumber}</p>
                    </div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-200 text-gray-700">
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Total: ${Number(order.totalAmount).toFixed(2)}
                  </p>
                  {order.trackingNumber && (
                    <p className="text-sm text-gray-600">Tracking: {order.trackingNumber}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Checkout Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-2xl font-light mb-4">Checkout</h3>
            <div className="mb-4">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-48 object-cover rounded"
              />
              <p className="mt-2 font-medium">{selectedProduct.name}</p>
              <p className="text-lg font-semibold">
                ${Number(selectedProduct.price).toFixed(2)}
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  max={selectedProduct.stock}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-4 py-2 border rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Shipping Name</label>
                <input
                  type="text"
                  value={shippingName}
                  onChange={(e) => setShippingName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Shipping Phone</label>
                <input
                  type="tel"
                  value={shippingPhone}
                  onChange={(e) => setShippingPhone(e.target.value)}
                  className="w-full px-4 py-2 border rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Shipping Address</label>
                <textarea
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border rounded-md"
                  required
                />
              </div>
            </div>
            {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
            <div className="flex space-x-4 mt-6">
              <button
                onClick={() => setSelectedProduct(null)}
                className="flex-1 border border-gray-300 py-2 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={placeOrder}
                disabled={placingOrder}
                className="flex-1 bg-black text-white py-2 rounded-md hover:bg-gray-800 disabled:opacity-50"
              >
                {placingOrder ? 'Placing...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
