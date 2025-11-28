import type { Metadata } from 'next';
import './globals.css';
import AuthLayout from '@/components/AuthLayout';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Creeper – Modern Clothing Store',
  description: 'Buy & sell clothes with ease',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (


    <html lang="en">
      <body className="antialiased">
        {/* Auth pages use their own layout, others get default */}
        {children}
      </body>
    </html>
  );
}