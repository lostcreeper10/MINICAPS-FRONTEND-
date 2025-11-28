'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api, { setAuthToken } from '@/lib/api';
import { setToken } from '@/lib/auth';
import { useRouter } from 'next/navigation';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type Form = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: Form) => {
    try {
      const res = await api.post('/login', data);
      const token = res.data.data.token;
      setToken(token);
      setAuthToken(token);
      router.push('/dashboard');
    } catch (e: any) {
      alert(e.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* LEFT – HERO (BLACK + GRAY DIAGONAL) */}
      <div className="relative flex-1 bg-black text-white overflow-hidden">
        {/* Gray diagonal overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-transparent opacity-90" />
        <div className="absolute inset-0 flex items-center justify-center p-8 lg:p-16">
          <div className="max-w-md text-center lg:text-left">
            <h1 className="text-6xl lg:text-8xl font-black tracking-tighter">CREEPER</h1>
            <p className="mt-6 text-lg lg:text-xl leading-relaxed text-gray-300">
              Discover unique fashion pieces, trendy fits, and timeless essentials —
              all curated to help you express your bold and authentic self.
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT – FORM (WHITE + GRAY) */}
      <div className="flex-1 flex items-center justify-center bg-white p-6 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <h2 className="text-2xl font-semibold text-center text-gray-900">Welcome Back</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                {...register('email')}
                type="email"
                className="mt-1 block w-full rounded-md border-0 bg-gray-100 h-11 px-4 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-gray-500 focus:bg-white"
                placeholder=""
              />
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <input
                {...register('password')}
                type="password"
                className="mt-1 block w-full rounded-md border-0 bg-gray-100 h-11 px-4 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-gray-500 focus:bg-white"
                placeholder=""
              />
              {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
            </div>

            {/* Forgot password */}
            <div className="text-right">
              <a href="#" className="text-sm text-gray-600 hover:text-gray-800 hover:underline">
                Forgot password?
              </a>
            </div>

            {/* Submit – GRAY BUTTON */}
            <button
              disabled={isSubmitting}
              type="submit"
              className="w-full rounded-md bg-gray-600 py-3 text-white font-medium hover:bg-gray-700 disabled:opacity-70 transition cursor-pointer"
            >
              {isSubmitting ? 'Logging in…' : 'Login'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-gray-500">or</span>
            </div>
          </div>

          {/* Google Sign-in – GRAY BUTTON */}
          <button
  type="button"
  onClick={() => router.push(`${process.env.NEXT_PUBLIC_API_URL}/auth/google`)}
  className="flex w-full items-center justify-center gap-3 rounded-md border border-gray-300 bg-gray-50 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 transition cursor-pointer"
>
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 6.75c1.63 0 3.06.56 4.21 1.65l3.15-3.15C17.45 2.91 14.97 2 12 2 7.7 2 3.99 4.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign in with Google
          </button>

          {/* Sign-up link */}
          <p className="text-center text-sm text-gray-600">
            Don’t have an account?{' '}
            <a href="/auth/signup" className="font-medium text-gray-800 hover:underline">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}