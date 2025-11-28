'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { getToken } from '@/lib/auth';

// Zod schema for form validation
const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().regex(/^\d{10,15}$/, 'Valid phone number required'),
  address: z.string().min(5, 'Address too short'),
});

type Form = z.infer<typeof schema>;

export default function OnboardingPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(schema),
  });

  // Redirect to signup if not logged in
  useEffect(() => {
    const token = getToken();
    if (!token) router.replace('/signup');
  }, [router]);

  // Submit handler
  const onSubmit = async (data: Form) => {
    try {
      const token = getToken();
      if (!token) {
        alert('You must be logged in');
        router.replace('/signup');
        return;
      }

      // Send onboarding data with auth header
      await api.post('/onboarding', data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      router.push('/dashboard');
    } catch (e: any) {
      console.error('Onboarding error:', e.response?.data || e.message);
      alert(e.response?.data?.message || 'Onboarding failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* LEFT – HERO */}
      <div className="relative flex-1 bg-black text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-transparent opacity-90" />
        <div className="absolute inset-0 flex items-center justify-center p-8 lg:p-16">
          <div className="max-w-md text-center lg:text-left">
            <h1 className="text-6xl lg:text-8xl font-black tracking-tighter">CREEPER</h1>
            <p className="mt-6 text-lg lg:text-xl leading-relaxed text-gray-300">
              One last step — tell us about yourself to start shopping.
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT – FORM */}
      <div className="flex-1 flex items-center justify-center bg-white p-6 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <h2 className="text-2xl font-semibold text-center text-gray-900">Complete Your Profile</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input
                {...register('name')}
                className="mt-1 block w-full rounded-md border-0 bg-gray-100 h-11 px-4 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-gray-500 focus:bg-white"
                placeholder="John Doe"
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input
                {...register('phone')}
                className="mt-1 block w-full rounded-md border-0 bg-gray-100 h-11 px-4 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-gray-500 focus:bg-white"
                placeholder="1234567890"
              />
              {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Shipping Address</label>
              <textarea
                {...register('address')}
                rows={3}
                className="mt-1 block w-full rounded-md border-0 bg-gray-100 px-4 py-3 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-gray-500 focus:bg-white resize-none"
                placeholder="123 Main St, City, Country"
              />
              {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>}
            </div>

            {/* Submit */}
            <button
              disabled={isSubmitting}
              type="submit"
              className="w-full rounded-md bg-gray-600 py-3 text-white font-medium hover:bg-gray-700 disabled:opacity-70 transition cursor-pointer"
            >
              {isSubmitting ? 'Saving…' : 'Continue to Dashboard'}
            </button>
          </form>

          {/* <p className="text-center text-sm text-gray-600">
            <a href="/dashboard" className="font-medium text-gray-800 hover:underline">
              Skip for now
            </a>
          </p> */}
        </div>
      </div>
    </div>
  );
}
