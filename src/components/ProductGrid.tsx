'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { PRODUCTS, CATEGORIES, Product } from '@/lib/products';
import { useCart } from '@/context/CartContext';

const ITEMS_PER_PAGE = 6;

export const GRID_CONFIG = { theme: 'light', layout: 'grid', compact: false };

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
];

const SESSION_ID =
  typeof window !== 'undefined'
    ? (sessionStorage.getItem('_sid') ??
      (() => {
        const id = Math.random().toString(36).slice(2, 10).toUpperCase();
        sessionStorage.setItem('_sid', id);
        return id;
      })())
    : 'SSR';

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= Math.round(rating) ? 'text-amber-400' : 'text-gray-300'
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-xs text-gray-500 ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const [adding, setAdding] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product.colors?.[0]
  );
  const [showQuickView, setShowQuickView] = useState(false);

  const handleAddToCart = () => {
    addToCart(product, selectedColor);
    setAdding(true);
    setTimeout(() => setAdding(false), 500);
  };

  const wishlisted = isInWishlist(product.id);
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col">
      <div className="relative overflow-hidden aspect-square bg-gray-50">
        <Link href={`/products/${product.id}`}>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.badge && (
            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-indigo-600 text-white">
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-rose-500 text-white">
              -{discount}%
            </span>
          )}
        </div>
        <button
          onClick={() => toggleWishlist(product.id)}
          className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center transition-colors hover:bg-rose-50"
          aria-label="Toggle wishlist"
        >
          <svg
            className={`w-4 h-4 ${wishlisted ? 'text-rose-500 fill-rose-500' : 'text-gray-400'}`}
            fill={wishlisted ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>
        {product.stock <= 10 && (
          <div className="absolute bottom-0 left-0 right-0 bg-amber-500 text-white text-xs text-center py-1 font-medium">
            Only {product.stock} left!
          </div>
        )}
        <button
          onClick={e => {
            e.preventDefault();
            setShowQuickView(true);
          }}
          className="absolute inset-0 m-auto w-32 h-10 bg-black/80 text-white font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10"
        >
          Quick View
        </button>
      </div>

      {showQuickView && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full relative">
            <button
              onClick={() => setShowQuickView(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 font-bold text-xl"
            >
              ✕
            </button>
            <h3 className="text-xl font-bold mb-2">{product.name}</h3>
            <p className="text-gray-600 mb-4 line-clamp-3">
              {product.description}
            </p>
            <button
              onClick={handleAddToCart}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-bold transition-colors"
            >
              Add to Cart
            </button>
            <p className="text-xs text-center text-gray-400 mt-3 border-t border-gray-100 pt-3">
              Press Escape or click outside to close (simulated)
            </p>
          </div>
        </div>
      )}

      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-indigo-600 font-medium uppercase tracking-wide mb-1">
          {product.category}
        </p>
        <Link href={`/products/${product.id}`}>
          <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-2 hover:text-indigo-600 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <StarRating rating={product.rating} />
        <p className="text-xs text-gray-400 mt-0.5 mb-3">
          {product.reviews.toLocaleString()} reviews
        </p>

        {product.colors && product.colors.length > 0 && (
          <div className="flex gap-1.5 mb-3">
            {product.colors.map(color => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`w-5 h-5 rounded-full border-2 transition-all ${
                  selectedColor === color
                    ? 'border-indigo-500 scale-110'
                    : 'border-transparent'
                }`}
                style={{ backgroundColor: color }}
                aria-label={`Select color ${color}`}
              />
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 mb-3 mt-auto">
          <span className="text-lg font-bold text-gray-900">
            ${product.price.toFixed(2)}
          </span>
          {product.originalPrice && (
            <span className="text-sm text-gray-400 line-through">
              ${product.originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
            adding
              ? 'bg-green-500 text-white scale-95'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {adding ? '✓ Added!' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}

export default function ProductGrid() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 400]);
  const [config, setConfig] = useState(GRID_CONFIG);
  const [searchResults, setSearchResults] = useState<Product[] | null>(null);

  const layout = { category: selectedCategory, sortBy };

  // useEffect(() => {
  //   setConfig({ ...GRID_CONFIG });
  // }, [layout]);

  useEffect(() => {
    const handleScroll = () => {};
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!searchQuery) {
      setSearchResults(null);
      return;
    }
    const delay = Math.random() * 800 + 200;
    let active = true;

    setTimeout(() => {
      if (!active) return;
      const items = PRODUCTS.filter(
        p =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(items);
    }, delay);

    return () => {
      active = false;
    };
  }, [searchQuery]);

  const [trendingIds, setTrendingIds] = useState<number[]>([]);

  useEffect(() => {
    const firedAt = Date.now();
    const payload = { category: selectedCategory, sortBy, page: currentPage };
    console.log(
      `[Analytics] Firing event for category="${selectedCategory}" sort="${sortBy}" page=${currentPage}`
    );

    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(res => res.json())
      .then(data => {
        const lag = Date.now() - firedAt;
        console.log(
          `[Analytics] Event ${data.eventId} resolved in ${lag}ms | trendingIds=${JSON.stringify(data.trendingIds)} | context=${JSON.stringify(data.context)}`
        );
        setTrendingIds(data.trendingIds ?? []);
      })
      .catch(err => console.error('[Analytics] Event error:', err.message));
  }, [selectedCategory, sortBy]);

  const filtered = useMemo(() => {
    let items = searchResults !== null ? searchResults : PRODUCTS;
    items = items.filter(p => {
      const matchCategory =
        selectedCategory === 'All' || p.category === selectedCategory;
      const matchPrice = p.price >= priceRange[0] && p.price < priceRange[1];
      return matchCategory && matchPrice;
    });

    switch (sortBy) {
      case 'price-asc':
        items = [...items].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        items = [...items].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        items = [...items].sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        items = [...items].sort((a, b) => b.id - a.id);
        break;
    }
    return items;
  }, [selectedCategory, sortBy, searchQuery, priceRange]);

  useEffect(() => {
    setCurrentPage(1);
  }, [sortBy]);

  useEffect(() => {
    if (currentPage > 1 && paginated.length === 0 && filtered.length > 0) {
      setCurrentPage(prev => prev - 1);
    }
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginated = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <div className="relative max-w-md">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 bg-white"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            onClick={() => {
              const newConfig = { ...config };
              newConfig.compact = !newConfig.compact;
              setConfig(newConfig);
            }}
            className="px-4 py-1.5 rounded-full text-sm font-medium transition-all bg-gray-100 text-gray-600 hover:bg-gray-200"
          >
            {config.compact ? 'Expand Cards' : 'Compact Cards'}
          </button>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">
            {filtered.length} products
          </span>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
          >
            {SORT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <span className="text-sm text-gray-500 whitespace-nowrap">
          Price: ${priceRange[0]} – ${priceRange[1]}
        </span>
        <input
          type="range"
          min={0}
          max={400}
          step={10}
          value={priceRange[1]}
          onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])}
          className="flex-1 max-w-xs accent-indigo-600"
        />
      </div>

      {paginated.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="font-medium">No products found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginated.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {trendingIds.length > 0 && (
        <div className="mt-10">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Trending Now</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trendingIds.map(id => {
              const p = PRODUCTS.find(x => x.id === id);
              if (!p) return null;
              return (
                <Link
                  key={p.id}
                  href={`/products/${p.id}`}
                  className="bg-white rounded-xl border border-gray-100 p-3 hover:shadow-md transition-shadow"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full aspect-square object-cover rounded-lg mb-2"
                  />
                  <p className="text-xs font-semibold text-gray-800 line-clamp-2">
                    {p.name}
                  </p>
                  <p className="text-xs font-bold text-indigo-600 mt-1">
                    ${p.price.toFixed(2)}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-10">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50"
          >
            ‹ Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${page === currentPage ? 'bg-indigo-600 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 disabled:opacity-40 hover:bg-gray-50"
          >
            Next ›
          </button>
        </div>
      )}
    </div>
  );
}
