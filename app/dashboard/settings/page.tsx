'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api, { setAuthToken } from '@/lib/api';
import { getToken, logout } from '@/lib/auth';
import DashboardLayout from '@/components/DashboardLayout';

type Tab = 'profile' | 'orders' | 'password' | 'account';

interface Profile {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  profileImage?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  trackingNumber?: string | null;
  totalAmount: string;
  createdAt: string;
}

function SettingsContent() {
  const router = useRouter();
  const params = useSearchParams();
  const initialTab = (params.get('tab') as Tab) || 'profile';
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [profile, setProfile] = useState<Profile>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });

  // Auto-clear message after 3 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/auth/login');
      return;
    }
    setAuthToken(token);

    const load = async () => {
      try {
        const [profileRes, ordersRes] = await Promise.all([
          api.get('/api/account/profile'),
          api.get('/api/orders'),
        ]);
        setProfile(profileRes.data.data || {});
        setOrders(ordersRes.data.data || []);
      } catch (err) {
        router.replace('/auth/login');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const saveProfile = async () => {
    setMessage(null);
    try {
      await api.patch('/api/account/profile', profile);
      setMessage({ text: 'Profile updated', type: 'success' });
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'Unable to update profile', type: 'error' });
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfile((prev) => ({ ...prev, profileImage: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const changePassword = async () => {
    setMessage(null);
    if (passwords.next !== passwords.confirm) {
      setMessage({ text: 'Passwords do not match', type: 'error' });
      return;
    }
    try {
      await api.patch('/api/account/password', {
        currentPassword: passwords.current,
        newPassword: passwords.next,
      });
      setMessage({ text: 'Password updated', type: 'success' });
      setPasswords({ current: '', next: '', confirm: '' });
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'Unable to update password', type: 'error' });
    }
  };

  const handleLogout = async () => {
    await logout();
    setAuthToken(null);
    router.replace('/auth/login');
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'profile', label: 'Edit Profile' },
    { key: 'orders', label: 'Orders' },
    { key: 'password', label: 'Change Password' },
    { key: 'account', label: 'Account' },
  ];

  const renderTab = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-gray-100 overflow-hidden">
                {profile.profileImage ? (
                  <img src={profile.profileImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    No image
                  </div>
                )}
              </div>
              <label className="text-sm font-medium text-gray-600 cursor-pointer">
                Upload
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">First name</label>
                <input
                  name="firstName"
                  value={profile.firstName || ''}
                  onChange={handleProfileChange}
                  className="mt-1 w-full border rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Last name</label>
                <input
                  name="lastName"
                  value={profile.lastName || ''}
                  onChange={handleProfileChange}
                  className="mt-1 w-full border rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Middle name</label>
                <input
                  name="middleName"
                  value={profile.middleName || ''}
                  onChange={handleProfileChange}
                  className="mt-1 w-full border rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Phone</label>
                <input
                  name="phone"
                  value={profile.phone || ''}
                  onChange={handleProfileChange}
                  className="mt-1 w-full border rounded-md px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600">Address</label>
              <textarea
                name="address"
                value={profile.address || ''}
                onChange={handleProfileChange}
                rows={4}
                className="mt-1 w-full border rounded-md px-3 py-2 resize-none"
              />
            </div>
            <button
              onClick={saveProfile}
              className="bg-black text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition"
            >
              Save profile
            </button>
          </div>
        );
      case 'orders':
        return (
          <div className="space-y-4">
            {orders.length === 0 && <p className="text-sm text-gray-500">No orders yet.</p>}
            {orders.map((order) => (
              <div key={order.id} className="border rounded-xl p-4 bg-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-[0.3em]">Order</p>
                    <p className="font-semibold">{order.orderNumber}</p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-700">
                    {order.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Tracking: {order.trackingNumber || '—'}
                </p>
                <p className="text-sm text-gray-500">Total: ${Number(order.totalAmount).toFixed(2)}</p>
              </div>
            ))}
          </div>
        );
      case 'password':
        return (
          <div className="space-y-4">
            <input
              type="password"
              placeholder="Current password"
              value={passwords.current}
              onChange={(e) => setPasswords((prev) => ({ ...prev, current: e.target.value }))}
              className="w-full border rounded-md px-3 py-2"
            />
            <input
              type="password"
              placeholder="New password"
              value={passwords.next}
              onChange={(e) => setPasswords((prev) => ({ ...prev, next: e.target.value }))}
              className="w-full border rounded-md px-3 py-2"
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={passwords.confirm}
              onChange={(e) => setPasswords((prev) => ({ ...prev, confirm: e.target.value }))}
              className="w-full border rounded-md px-3 py-2"
            />
            <button
              onClick={changePassword}
              className="bg-black text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition"
            >
              Update password
            </button>
          </div>
        );
      case 'account':
        return (
          <div className="space-y-4">
            <p className="text-sm text-gray-500">Log out from this device.</p>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        );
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
    <DashboardLayout onScrollToProducts={() => router.push('/dashboard')}>
      <section className="max-w-5xl mx-auto px-6 py-16 space-y-10">
        <div>
          <p className="text-xs tracking-[0.4em] text-gray-500 uppercase">Settings</p>
          <h1 className="text-4xl font-semibold">Manage your account</h1>
        </div>
        <div className="flex gap-3 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                activeTab === tab.key
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* SUCCESS / ERROR MESSAGE */}
        {message && (
          <div
            className={`p-3 rounded-lg text-sm font-medium transition-all ${
              message.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
          {renderTab()}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
