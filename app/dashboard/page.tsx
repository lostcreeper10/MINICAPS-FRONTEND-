'use client';

import { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Search, Menu, X, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import api, { setAuthToken } from '@/lib/api';
import { getToken, removeToken } from '@/lib/auth';
import Footer from "@/components/Footer"

interface User {
  id: string;
  email: string;
  name: string | null;
  isOnboarded: boolean;
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const productsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) return router.replace('/auth/login');

    setAuthToken(token);
    api.get('/me')
      .then(res => {
        const data = res.data.data;
        if (!data.isOnboarded) router.replace('/auth/onboarding');
        else setUser(data);
      })
      .catch(() => {
        removeToken();
        router.replace('/auth/login');
      });
  }, [router]);

  const logout = () => {
    removeToken();
    setAuthToken(null);
    router.push('/auth/login');
  };

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-5xl font-black tracking-widest text-white">CREEPER</div>
      </div>
    );
  }

  return (
    <>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black text-white">
        <div className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          <h1 className="text-2xl font-black tracking-wider">CREEPER</h1>
          <div className="flex items-center gap-6">
            <Search className="w-5 h-5 cursor-pointer" />
            <ShoppingBag className="w-5 h-5 cursor-pointer" />
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex items-center bg-white">
        <div className="container mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Text */}
          <div className="space-y-8">
            <p className="text-5xl font-light tracking-widest">Welcome to</p>
            <h1 className="text-8xl lg:text-9xl font-black tracking-tighter">CREEPER</h1>
            <p className="text-lg font-light tracking-wide max-w-md leading-relaxed text-gray-700">
              Discover unique fashion pieces, trendy fits, and timeless essentials — all curated to help you express your bold and authentic self.
            </p>
            <button
              onClick={scrollToProducts}
              className="mt-8 bg-black text-white px-10 py-4 rounded-full font-bold tracking-widest flex items-center gap-3 hover:bg-gray-800 transition"
            >
              <ShoppingBag className="w-5 h-5" />
              SHOP NOW
            </button>
          </div>

          {/* Right Model Image */}
          <div className="hidden lg:block relative">
            <Image
              src="/hero-model.jpg"
              alt="CREEPER Model"
              width={800}
              height={1200}
              className="object-cover rounded-lg"
              priority
            />
          </div>
        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section ref={productsRef} className="py-24 bg-white">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-black tracking-widest">THE BEST PRODUCTS</h2>
        </div>

        <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
          {[
            { name: "Long Avenue", price: 100 },
            { name: "Black Suit", price: 100 },
            { name: "Runaway Ready", price: 100 },
            { name: "Glam Haven", price: 100 },
          ].map((product, i) => (
            <div key={i} className="group cursor-pointer">
              <div className="relative overflow-hidden rounded-3xl mb-4">
                <Image
                  src={`/product-${i + 1}.jpg`}
                  alt={product.name}
                  width={600}
                  height={800}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-medium tracking-wide">{product.name}</h3>
                  <p className="text-gray-600">${product.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <ShoppingBag className="w-5 h-5 opacity-0 group-hover:opacity-100 transition" />
                  <button className="bg-black text-white px-6 py-2 rounded-full text-sm font-bold hover:bg-gray-800 transition">
                    BUY
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

          <Footer/>
    </>
  );  
}