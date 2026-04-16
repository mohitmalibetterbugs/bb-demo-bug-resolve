import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";

export default function HomePage() {
  return (
    <>
      
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6 backdrop-blur-sm">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Spring Sale · Up to 50% off
            </span>
            <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight tracking-tight">
              Shop Smarter.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-indigo-300">
                Live Better.
              </span>
            </h1>
            <p className="text-lg text-indigo-200 mb-8 leading-relaxed">
              Discover thousands of premium products across electronics, fashion, footwear,
              and lifestyle — all with free shipping and easy 30-day returns.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#products"
                className="inline-flex items-center gap-2 bg-white text-indigo-900 font-bold px-6 py-3.5 rounded-xl hover:bg-indigo-50 transition-colors"
              >
                Shop Now
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
              <Link
                href="/wishlist"
                className="inline-flex items-center gap-2 border border-white/30 text-white font-semibold px-6 py-3.5 rounded-xl hover:bg-white/10 transition-colors backdrop-blur-sm"
              >
                My Wishlist
              </Link>
            </div>
          </div>
        </div>

        
        <div className="relative border-t border-white/10 bg-white/5 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                { value: "10K+", label: "Products" },
                { value: "50K+", label: "Happy Customers" },
                { value: "4.9★", label: "Average Rating" },
                { value: "Free", label: "Shipping" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-indigo-300">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Electronics", emoji: "📱", color: "from-blue-500 to-indigo-600" },
            { label: "Fashion", emoji: "👗", color: "from-pink-500 to-rose-600" },
            { label: "Footwear", emoji: "👟", color: "from-amber-500 to-orange-600" },
            { label: "Lifestyle", emoji: "✨", color: "from-emerald-500 to-teal-600" },
          ].map((cat) => (
            <div
              key={cat.label}
              className={`relative overflow-hidden bg-gradient-to-br ${cat.color} rounded-2xl p-6 text-white cursor-pointer hover:scale-105 transition-transform shadow-md`}
            >
              <div className="text-4xl mb-2">{cat.emoji}</div>
              <p className="font-bold text-lg">{cat.label}</p>
              <p className="text-sm text-white/70">Explore →</p>
            </div>
          ))}
        </div>
      </section>

      
      <section id="products">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">All Products</h2>
          </div>
        </div>
        <ProductGrid />
      </section>

      
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="text-white text-center md:text-left">
            <p className="text-sm font-semibold text-indigo-200 uppercase tracking-wider mb-2">
              Limited Time Offer
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-2">Get 20% Off!</h2>
            <p className="text-indigo-200 text-lg">Use coupon code <span className="font-bold text-white bg-white/20 px-2 py-0.5 rounded-lg">SAVE20</span> at checkout</p>
          </div>
          <Link
            href="/cart"
            className="flex-shrink-0 bg-white text-indigo-700 font-bold px-8 py-4 rounded-xl hover:bg-indigo-50 transition-colors text-lg"
          >
            Shop Now →
          </Link>
        </div>
      </section>
    </>
  );
}
