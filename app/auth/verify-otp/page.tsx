'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthLayout from '@/components/AuthLayout';
import api from '@/lib/api';
import Link from 'next/link';

export default function VerifyOTPPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInput = (i: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const newCode = [...code];
    newCode[i] = val;
    setCode(newCode);
    if (val && i < 5) {
      document.getElementById(`otp-${i + 1}`)?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.some(d => d === '')) return setError('Enter all 6 digits');

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/api/auth/verify-otp', {
        email,
        code: code.join(''),
      });

      const resetToken = res.data.data.resetToken; // ← FIXED: correct path

      // Store token securely (not in URL!)
      localStorage.setItem('passwordResetToken', resetToken);

      // Redirect without exposing token
      router.push('/auth/reset-password');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid or expired code');
    } finally {
      setLoading(false);
    }
  };

  if (!email) {
    return (
      <AuthLayout>
        <div className="text-center py-20">
          <p className="text-red-600">Invalid or missing email. Please start over.</p>
          <Link href="/auth/forgot-password" className="text-blue-600 underline">
            Go back
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="max-w-md mx-auto text-center">
        <h2 className="text-2xl font-light mb-2">Enter Verification Code</h2>
        <p className="text-sm text-gray-600 mb-6">
          We sent a 6-digit code to <strong>{email}</strong>
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center gap-3">
            {code.map((digit, i) => (
              <input
                key={i}
                id={`otp-${i}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleInput(i, e.target.value)}
                className="w-14 h-14 text-2xl font-bold text-center border-2 rounded-lg focus:border-black focus:outline-none"
                required
              />
            ))}
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading || code.some(d => d === '')}
            className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-900 disabled:opacity-50 transition"
          >
            {loading ? 'Verifying...' : 'Continue'}
          </button>
        </form>

        <div className="mt-6 text-sm">
          Didn't receive it?{' '}
          <Link href="/auth/forgot-password" className="text-blue-600 hover:underline">
            Resend code
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}