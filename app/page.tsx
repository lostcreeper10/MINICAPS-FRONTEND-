'use client';

import { useState, useEffect } from 'react';
import { ShoppingBag, Menu, X, ArrowRight, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { getToken } from '@/lib/auth';
import Footer from "@/components/Footer"

export default function CreeperLanding() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Detect login only on client
  useEffect(() => {
    setIsLoggedIn(!!getToken());
  }, []);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hero slider
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Smart redirect
  const SmartLink = ({ children, className }: { children: React.ReactNode; className?: string }) => {
    const href = isLoggedIn ? '/dashboard' : '/auth/login';
    return <Link href={href} className={className}>{children}</Link>;
  };

  const heroSlides = [
    {
      title: "Welcome to",
      subtitle: "CREEPER",
      description: "Discover unique fashion pieces, trendy fits, and timeless essentials — all curated to help you express your bold and authentic self.",
    },
    {
      title: "Bold Fashion",
      subtitle: "Your Style",
      description: "Curated collections that define modern elegance and timeless sophistication for the confident you.",
    },
    {
      title: "Authentic",
      subtitle: "Expression",
      description: "Where fashion meets individuality. Every piece tells your unique story.",
    }
  ];

  const products = [
    { name: "Long Avenue", price: "$100.00", color: "bg-gray-200" },
    { name: "Black Suit", price: "$100.00", color: "bg-gray-400" },
    { name: "Runaway Ready", price: "$100.00", color: "bg-rose-100" },
    { name: "Glam Haven", price: "$100.00", color: "bg-gray-600" }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-sm' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-light tracking-widest">
            <span className={isScrolled ? 'text-black' : 'text-white'}>CREEPER</span>
          </div>

          {/* Desktop */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#products" className={`text-sm tracking-wide transition ${isScrolled ? 'text-gray-700 hover:text-black' : 'text-white hover:text-gray-200'}`}>PRODUCTS</a>
            <a href="#about" className={`text-sm tracking-wide transition ${isScrolled ? 'text-gray-700 hover:text-black' : 'text-white hover:text-gray-200'}`}>ABOUT</a>
            <a href="#contact" className={`text-sm tracking-wide transition ${isScrolled ? 'text-gray-700 hover:text-black' : 'text-white hover:text-gray-200'}`}>CONTACT</a>
            {isLoggedIn ? (
              <Link href="/dashboard">
                <button className="text-sm tracking-wide text-white bg-black px-6 py-2 hover:bg-gray-800 transition cursor-pointer">
                  DASHBOARD
                </button>
              </Link>
            ) : (
              <Link href="/auth/login">
                <button className="text-sm tracking-wide text-white bg-black px-6 py-2 hover:bg-gray-800 transition cursor-pointer">
                  LOGIN
                </button>
              </Link>
            )}
          </div>

          {/* Icons */}
          <div className="flex items-center space-x-4">
            <button className={isScrolled ? 'text-black' : 'text-white'}>
              <ShoppingBag className="w-5 h-5 cursor-pointer" />
            </button>
            <button className={isScrolled ? 'text-black' : 'text-white'}>
              <MessageCircle className="w-5 h-5 cursor-pointer" />
            </button>
            <button
              className={`md:hidden ${isScrolled ? 'text-black' : 'text-white'}`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="px-6 py-4 space-y-4">
              <a href="#products" className="block text-sm tracking-wide text-gray-700">PRODUCTS</a>
              <a href="#about" className="block text-sm tracking-wide text-gray-700">ABOUT</a>
              <a href="#contact" className="block text-sm tracking-wide text-gray-700">CONTACT</a>
              <Link href={isLoggedIn ? '/dashboard' : '/auth/login'} className="block w-full">
                <button className="w-full text-sm tracking-wide text-white bg-black px-6 py-2 cursor-pointer">
                  {isLoggedIn ? 'DASHBOARD' : 'LOGIN'}
                </button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative h-screen overflow-hidden">
        {heroSlides.map((slide, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-1000 ${currentSlide === i ? 'opacity-100' : 'opacity-0'}`}
          >
            <div className="h-full flex">
              <div className="w-full lg:w-1/2 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center px-8 md:px-16">
                <div className="max-w-xl text-white">
                  <h2 className="text-5xl md:text-6xl lg:text-7xl font-thin mb-4 tracking-wide">{slide.title}</h2>
                  <h1 className="text-6xl md:text-7xl lg:text-8xl font-light tracking-widest mb-8">{slide.subtitle}</h1>
                  <p className="text-base md:text-lg leading-relaxed text-gray-300 mb-12 font-light">{slide.description}</p>
                  <SmartLink>
                    <button className="group bg-black text-white px-10 py-3 text-sm tracking-widest hover:bg-gray-800 transition flex items-center space-x-3 cursor-pointer">
                      <ShoppingBag className="w-4 h-4" />
                      <span>SHOP NOW</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                    </button>
                  </SmartLink>
                </div>
              </div>
              <div className="hidden lg:block w-1/2 bg-gray-100 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-3/4 h-4/5 bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg shadow-2xl"></div>
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-10">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`w-2 h-2 rounded-full transition ${currentSlide === i ? 'bg-white w-8' : 'bg-white/50'}`}
            />
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-light tracking-widest mb-4">THE BEST PRODUCTS</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((p, i) => (
              <div key={i} className="group">
                <div className={`${p.color} aspect-[3/4] rounded-lg mb-4 flex items-center justify-center overflow-hidden`}>
                  <div className="w-3/4 h-4/5 bg-white/10 rounded-lg"></div>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-light tracking-wide mb-1">{p.name}</h3>
                    <p className="text-lg font-medium">{p.price}</p>
                  </div>
                  <button className="p-2 hover:bg-gray-200 rounded-full transition cursor-pointer">
                    <ShoppingBag className="w-5 h-5" />
                  </button>
                </div>
                <SmartLink className="block w-full">
                  <button className="w-full bg-black text-white py-2 text-sm tracking-widest hover:bg-gray-800 transition cursor-pointer">BUY</button>
                </SmartLink>
              </div>
            ))}
          </div>

          <div className="text-center mt-16">
            <SmartLink>
              <button className="bg-white border border-black text-black px-12 py-3 text-sm tracking-widest hover:bg-black hover:text-white transition cursor-pointer">
                VIEW ALL PRODUCTS
              </button>
            </SmartLink>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-light tracking-widest mb-6">ABOUT CREEPER</h2>
              <p className="text-gray-600 leading-relaxed mb-6 font-light">
                Discover unique fashion pieces, trendy fits, and timeless essentials — all curated to help you express your bold and authentic self.
              </p>
              <p className="text-gray-600 leading-relaxed mb-8 font-light">
                We believe fashion is more than clothing. It's a statement, an identity, and a form of self-expression. Every piece in our collection is carefully selected to empower you.
              </p>
              <button className="bg-black text-white px-10 py-3 text-sm tracking-widest hover:bg-gray-800 transition">
                LEARN MORE
              </button>
            </div>
            <div className="bg-gray-200 aspect-square rounded-lg"></div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-black text-white">
        <div className="max-w-4xl mx-auto text-center px-6">
          <h2 className="text-4xl md:text-5xl font-light tracking-widest mb-6">JOIN THE CREEPER COMMUNITY</h2>
          <p className="text-lg text-gray-300 mb-12 font-light">
            Sign up now and get exclusive access to new collections and special offers
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <input
              type="email"
              placeholder="Enter your email"
              className="px-6 py-3 bg-white text-black placeholder-gray-500 text-sm tracking-wide focus:outline-none"
            />
            <button className="bg-white text-black px-10 py-3 text-sm tracking-widest hover:bg-gray-200 transition cursor-pointer">
              SUBSCRIBE
            </button>
          </div>
        </div>
      </section>


            <Footer/>
  
    </div>
  );
}