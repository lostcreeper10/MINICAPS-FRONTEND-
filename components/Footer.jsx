'use client'

export default function Footer() {

    return (

<footer className="bg-white border-t py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-light tracking-widest mb-4">CREEPER</h3>
              <p className="text-sm text-gray-600 font-light">Bold fashion, authentic style</p>
            </div>
            <div>
              <h4 className="text-sm tracking-wider mb-4 font-medium">SHOP</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-black transition">New Arrivals</a></li>
                <li><a href="#" className="hover:text-black transition">Best Sellers</a></li>
                <li><a href="#" className="hover:text-black transition">Collections</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm tracking-wider mb-4 font-medium">COMPANY</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-black transition">About Us</a></li>
                <li><a href="#" className="hover:text-black transition">Contact</a></li>
                <li><a href="#" className="hover:text-black transition">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm tracking-wider mb-4 font-medium">LEGAL</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-black transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-black transition">Terms of Service</a></li>
                <li><a href="#" className="hover:text-black transition">Shipping Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-8 text-center text-sm text-gray-500">
            <p>© 2025 CREEPER. All rights reserved.</p>
          </div>
        </div>
      </footer>
    );
      }