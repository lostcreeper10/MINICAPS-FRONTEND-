'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, User, Settings, LogOut, ShoppingCart } from 'lucide-react';
import { logout, getToken } from '@/lib/auth';
import { setAuthToken } from '@/lib/api';

export default function DashboardLayout({ 
  children, 
  onScrollToProducts,
  cartItemCount = 0
}: { 
  children: ReactNode;
  onScrollToProducts?: () => void;
  cartItemCount?: number;
}) {
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    setAuthToken(null);
    router.push('/auth/login');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard">
              <h1 className="text-2xl font-light tracking-widest text-black cursor-pointer">
                CREEPER
              </h1>
            </Link>

            <div className="flex items-center space-x-6">
              <button
                onClick={onScrollToProducts}
                className="flex items-center space-x-2 text-sm text-gray-700 hover:text-black transition"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Products</span>
              </button>
              <Link
                href="/dashboard/cart"
                className="flex items-center space-x-2 text-sm text-gray-700 hover:text-black transition relative"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Cart</span>
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-black text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItemCount > 9 ? '9+' : cartItemCount}
                  </span>
                )}
              </Link>
              <Link
                href="/dashboard/settings"
                className="flex items-center space-x-2 text-sm text-gray-700 hover:text-black transition"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-sm text-red-600 hover:text-red-800 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main>{children}</main>
    </div>
  );
}


