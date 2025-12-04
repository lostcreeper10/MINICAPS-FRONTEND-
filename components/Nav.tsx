'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getToken } from '@/lib/auth';

export default function Nav() {
  const router = useRouter();
  const token = getToken();

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/">
            <h1 className="text-2xl font-light tracking-widest text-black cursor-pointer">
              CREEPER
            </h1>
          </Link>

          <div className="flex items-center space-x-4">
            {token ? (
              <>
                <Link href="/dashboard" className="text-sm text-gray-700 hover:text-black">
                  Dashboard
                </Link>
                <Link href="/dashboard/settings" className="text-sm text-gray-700 hover:text-black">
                  Settings
                </Link>
              </>
            ) : (
              <Link href="/auth/login">
                <button className="bg-black text-white px-6 py-2 text-sm hover:bg-gray-800 transition">
                  Login
                </button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}


