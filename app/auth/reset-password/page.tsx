'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AuthLayout from '@/components/AuthLayout';
import api from '@/lib/api';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('passwordResetToken');
    if (!token) {
      setError('Session expired. Please request a new code.');
      setTimeout(() => router.push('/auth/forgot-password'), 3000);
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    const token = localStorage.getItem('passwordResetToken');
    if (!token) {
      setError('Invalid session');
      return;
    }

    setLoading(true);

    try {
      await api.post('/api/auth/reset-password', {
        token,
        password,
      });

      localStorage.removeItem('passwordResetToken'); // ← Clean up
      setSuccess(true);
      setTimeout(() => router.push('/auth/login'), 3000);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to reset password';
      setError(msg);
      if (msg.includes('expired') || msg.includes('invalid')) {
        localStorage.removeItem('passwordResetToken');
        setTimeout(() => router.push('/auth/forgot-password'), 4000);
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <AuthLayout>
        <div className="text-center py-20">
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-4">Password Changed!</h1>
          <p className="text-gray-600">You can now log in with your new password.</p>
          <p className="text-sm text-gray-500 mt-4">Redirecting to login...</p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-light text-center mb-8">Set New Password</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="password"
            placeholder="New password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-5 py-4 border rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-black"
            required
            minLength={6}
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full px-5 py-4 border rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-black"
            required
          />

          <button
            type="submit"
            disabled={loading || !password || password !== confirm || password.length < 6}
            className="w-full bg-black text-white py-4 rounded-xl font-medium hover:bg-gray-900 disabled:opacity-50 transition"
          >
            {loading ? 'Saving...' : 'Change Password'}
          </button>
        </form>

        <div className="text-center mt-8">
          <Link href="/auth/login" className="text-sm text-gray-600 hover:text-black">
            Back to Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}