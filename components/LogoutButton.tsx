'use client';

import { useRouter } from 'next/navigation';
import { logout } from '@/lib/auth';
import { setAuthToken } from '@/lib/api';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    setAuthToken(null);
    router.push('/auth/login');
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition"
    >
      Logout
    </button>
  );
}


