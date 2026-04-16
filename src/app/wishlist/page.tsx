"use client";

import { useCart } from "@/context/CartContext";
import { getProductById, Product, PRODUCTS } from "@/lib/products";
import Link from "next/link";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useCart();

  const wishlistProducts = wishlist
    .map((id) => getProductById(id))
    .filter(Boolean) as Product[];

  const sorted = [...wishlistProducts].sort((a, b) => a.rating - b.rating);

  if (wishlist.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-rose-200" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
        <p className="text-gray-500 mb-8">Save items you love to come back to them later.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
        >
          Discover Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
          <p className="text-gray-500 text-sm mt-1">
            {wishlist.length} item{wishlist.length !== 1 ? "s" : ""} · Sorted by Top Rated
          </p>
        </div>
        <Link href="/" className="text-sm text-indigo-600 hover:underline font-medium">
          Continue Shopping →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {sorted.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-lg transition-shadow"
          >
            <div className="relative aspect-square bg-gray-50 overflow-hidden">
              <Link href={`/products/${product.id}`}>
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <button
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center hover:bg-rose-50 transition-colors"
                aria-label="Remove from wishlist"
              >
                <svg className="w-4 h-4 text-rose-500 fill-rose-500" fill="currentColor" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
            <div className="p-4 flex flex-col flex-1">
              <p className="text-xs text-indigo-600 font-medium uppercase tracking-wide mb-1">{product.category}</p>
              <Link href={`/products/${product.id}`}>
                <h3 className="font-semibold text-gray-900 text-sm leading-tight hover:text-indigo-600 transition-colors line-clamp-2 mb-2">
                  {product.name}
                </h3>
              </Link>
              <div className="flex items-center gap-1 mb-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <svg key={s} className={`w-3.5 h-3.5 ${s <= Math.round(product.rating) ? "text-amber-400" : "text-gray-200"}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
                <span className="text-xs text-gray-400 ml-1">{product.rating}</span>
              </div>
              <div className="flex items-center gap-2 mt-auto pt-2">
                <span className="font-bold text-gray-900">${product.price.toFixed(2)}</span>
                {product.originalPrice && (
                  <span className="text-xs text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
                )}
              </div>
              <button
                onClick={() => addToCart(product)}
                className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      
      <div className="mt-16">
        <h2 className="text-xl font-bold text-gray-900 mb-6">You Might Also Like</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {PRODUCTS.filter((p) => !wishlist.includes(p.id)).slice(0, 4).map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              className="group bg-white rounded-2xl border border-gray-100 p-3 hover:shadow-md transition-shadow"
            >
              <div className="aspect-square bg-gray-50 rounded-xl overflow-hidden mb-3">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <p className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-tight mb-1">{p.name}</p>
              <p className="text-sm font-bold text-indigo-600">${p.price.toFixed(2)}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
