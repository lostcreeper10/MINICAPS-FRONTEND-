'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import api, { setAuthToken } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { ShoppingCart, Plus, Minus, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    image: string;
    price: string;
    stock: number;
    category: { name: string };
  };
}

interface Cart {
  id: string;
  items: CartItem[];
  total: string;
}

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/auth/login');
      return;
    }

    setAuthToken(token);
    loadCart();
  }, [router]);

  const loadCart = async () => {
    try {
      const res = await api.get('/api/cart');
      setCart(res.data.data);
      
      // Load user profile for shipping details
      const profileRes = await api.get('/api/auth/me');
      const profile = profileRes.data.data;
      setShippingName([profile.firstName, profile.lastName].filter(Boolean).join(' ').trim());
      setShippingPhone(profile.phone || '');
      setShippingAddress(profile.address || '');
    } catch (err: any) {
      console.error('Failed to load cart:', err);
      if (err.response?.status === 401) {
        router.replace('/auth/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(itemId);
      return;
    }

    setUpdating(itemId);
    setError('');

    try {
      await api.put(`/api/cart/items/${itemId}`, { quantity: newQuantity });
      await loadCart();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update quantity');
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = async (itemId: string) => {
    setUpdating(itemId);
    setError('');

    try {
      await api.delete(`/api/cart/items/${itemId}`);
      await loadCart();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove item');
    } finally {
      setUpdating(null);
    }
  };

  const checkout = async () => {
    if (!cart || cart.items.length === 0) {
      setError('Cart is empty');
      return;
    }

    if (!shippingName || !shippingPhone || !shippingAddress) {
      setError('Please complete your shipping details');
      return;
    }

    setCheckingOut(true);
    setError('');

    try {
      // Create order from cart items
      const items = cart.items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));

      await api.post('/api/orders', {
        items,
        shippingName,
        shippingPhone,
        shippingAddress,
      });

      // Clear cart
      await api.delete('/api/cart');

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout cartItemCount={0}>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-5xl font-black tracking-widest text-gray-400">CREEPER</div>
        </div>
      </DashboardLayout>
    );
  }

  const cartItemCount = cart?.items?.length || 0;

  return (
    <DashboardLayout cartItemCount={cartItemCount}>
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-black mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Products</span>
          </Link>

          <h1 className="text-4xl font-light tracking-widest mb-8">SHOPPING CART</h1>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-md text-sm">{error}</div>
          )}

          {!cart || cart.items.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-2xl font-light mb-2">Your cart is empty</h2>
              <p className="text-gray-600 mb-6">Add some products to get started!</p>
              <Link
                href="/dashboard"
                className="inline-block bg-black text-white px-8 py-3 hover:bg-gray-800 transition"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-lg p-6 flex flex-col md:flex-row gap-6"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full md:w-32 h-32 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium text-lg mb-1">{item.product.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{item.product.category.name}</p>
                      <p className="text-lg font-semibold mb-4">
                        ${Number(item.product.price).toFixed(2)}
                      </p>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 border rounded">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={updating === item.id}
                            className="p-2 hover:bg-gray-100 disabled:opacity-50"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-4 py-2 min-w-[3rem] text-center">
                            {updating === item.id ? '...' : item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={updating === item.id || item.quantity >= item.product.stock}
                            className="p-2 hover:bg-gray-100 disabled:opacity-50"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          disabled={updating === item.id}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50 flex items-center space-x-1"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                      </div>
                      {item.quantity >= item.product.stock && (
                        <p className="text-xs text-orange-600 mt-2">
                          Maximum stock reached
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold">
                        ${(Number(item.product.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkout Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg p-6 sticky top-24">
                  <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span>${Number(cart.total).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Items</span>
                      <span>{cart.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>${Number(cart.total).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium mb-1">Shipping Name *</label>
                      <input
                        type="text"
                        value={shippingName}
                        onChange={(e) => setShippingName(e.target.value)}
                        className="w-full px-4 py-2 border rounded-md"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Shipping Phone *</label>
                      <input
                        type="tel"
                        value={shippingPhone}
                        onChange={(e) => setShippingPhone(e.target.value)}
                        className="w-full px-4 py-2 border rounded-md"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Shipping Address *</label>
                      <textarea
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-2 border rounded-md"
                        required
                      />
                    </div>
                  </div>

                  <button
                    onClick={checkout}
                    disabled={checkingOut || cart.items.length === 0}
                    className="w-full bg-black text-white py-3 rounded-md hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {checkingOut ? 'Processing...' : 'Checkout'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

