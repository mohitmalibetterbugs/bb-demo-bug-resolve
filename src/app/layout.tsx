import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ShopifyX — Premium E-Commerce',
  description:
    'Discover premium products across electronics, fashion, footwear, and lifestyle. Shop the best deals with free shipping.',
  keywords: 'ecommerce, shopping, electronics, fashion, deals',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} bg-gray-50 text-gray-900 antialiased`}
      >
        <CartProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <footer className="bg-white border-t border-gray-100 py-10 mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-md flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3z" />
                      </svg>
                    </div>
                    <span className="font-bold text-gray-900">ShopifyX</span>
                  </div>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Your one-stop shop for premium products at unbeatable
                    prices.
                  </p>
                </div>
                {[
                  {
                    title: 'Shop',
                    links: ['Electronics', 'Fashion', 'Footwear', 'Lifestyle'],
                  },
                  {
                    title: 'Support',
                    links: ['FAQ', 'Shipping Info', 'Returns', 'Contact Us'],
                  },
                  {
                    title: 'Company',
                    links: ['About', 'Blog', 'Careers', 'Press'],
                  },
                ].map(section => (
                  <div key={section.title}>
                    <p className="font-semibold text-gray-700 text-sm mb-3">
                      {section.title}
                    </p>
                    <ul className="space-y-2">
                      {section.links.map(link => (
                        <li key={link}>
                          <span className="text-sm text-gray-400 cursor-pointer hover:text-indigo-600 transition-colors">
                            {link}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-xs text-gray-400">
                  © 2024 ShopifyX. All rights reserved.
                </p>
                <div className="flex gap-4 text-xs text-gray-400">
                  <span className="cursor-pointer hover:text-indigo-600 transition-colors">
                    Privacy Policy
                  </span>
                  <span className="cursor-pointer hover:text-indigo-600 transition-colors">
                    Terms of Service
                  </span>
                </div>
              </div>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
