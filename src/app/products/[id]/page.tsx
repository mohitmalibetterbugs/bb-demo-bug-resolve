'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getProductById, PRODUCTS, Product } from '@/lib/products';
import { useCart } from '@/context/CartContext';
import Link from 'next/link';

const SESSION_ID =
  typeof window !== 'undefined'
    ? (sessionStorage.getItem('_sid') ??
      Math.random().toString(36).slice(2, 10).toUpperCase())
    : 'SSR';
const cid = () => `${SESSION_ID}-${Date.now().toString(36)}`;

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <svg
          key={star}
          className={`w-5 h-5 ${star <= Math.round(rating) ? 'text-amber-400' : 'text-gray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function ProductDetailPage() {
  const params = useParams();
  const productId = Number(params.id);
  const product = getProductById(productId);

  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    addToRecentlyViewed,
    recentlyViewed,
  } = useCart();
  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product?.colors?.[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<
    'description' | 'specs' | 'reviews'
  >('description');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (productId) {
      addToRecentlyViewed(productId);
    }

    const rawId = params.id;
    fetch('/api/tracking/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: rawId, sessionId: SESSION_ID, ts: Date.now() }),
    })
      .then(res => {
        if (!res.ok) throw new Error(`View tracking rejected: HTTP ${res.status}`);
      })
      .catch(err => {
        console.error(`Tracking error: ${err.message}`);
      });
  }, [productId]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-2xl font-bold text-gray-700">Product not found</p>
        <Link
          href="/"
          className="mt-4 inline-block text-indigo-600 hover:underline"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  const wishlisted = isInWishlist(productId);
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    addToCart(product, selectedColor);
    setAdding(true);
    setTimeout(() => setAdding(false), 1200);
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity(prev => Math.max(1, Math.min(prev + delta, product.stock)));
  };

  const relatedProducts = PRODUCTS.filter(
    p => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const specs = [
    { label: 'Category', value: product.category },
    { label: 'Rating', value: `${product.rating} / 5` },
    { label: 'Reviews', value: product.reviews.toLocaleString() },
    {
      label: 'In Stock',
      value: product.stock > 20 ? 'In Stock' : `${product.stock} remaining`,
    },
    { label: 'SKU', value: `SKU-${product.id.toString().padStart(4, '0')}` },
  ];

  const recentlyViewedProducts = recentlyViewed
    .filter(id => id !== productId)
    .slice(0, 4)
    .map(id => getProductById(id))
    .filter(Boolean) as Product[];

  const staticReviews = [
    {
      name: 'Alex M.',
      rating: 5,
      text: 'Absolutely love this product. Quality exceeded my expectations!',
      date: '2 days ago',
    },
    {
      name: 'Sarah K.',
      rating: 4,
      text: 'Really great, minor packaging issue but product itself is perfect.',
      date: '1 week ago',
    },
    {
      name: 'James T.',
      rating: 5,
      text: 'Fast shipping, great quality. Would definitely recommend.',
      date: '2 weeks ago',
    },
  ];

  const [helpfulCounts, setHelpfulCounts] = useState<Record<string, number>>({});

  const handleHelpfulClick = async (reviewName: string) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    setHelpfulCounts(prev => ({ ...prev, [reviewName]: (prev[reviewName] || 0) + 1 }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
        <Link href="/" className="hover:text-indigo-600 transition-colors">
          Shop
        </Link>
        <svg
          className="w-3 h-3"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-500">{product.category}</span>
        <svg
          className="w-3 h-3"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-800 font-medium truncate max-w-[200px]">
          {product.name}
        </span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="relative">
          <div className="aspect-square bg-gray-50 rounded-3xl overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.badge && (
            <div className="absolute top-4 left-4 bg-indigo-600 text-white text-sm font-semibold px-3 py-1 rounded-full">
              {product.badge}
            </div>
          )}
          {discount > 0 && (
            <div className="absolute top-4 right-4 bg-rose-500 text-white text-sm font-semibold px-3 py-1 rounded-full">
              -{discount}% OFF
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-2">
            {product.category}
          </p>
          <h1 className="text-3xl font-bold text-gray-900 mb-3 leading-tight">
            {product.name}
          </h1>
          <div className="flex items-center gap-3 mb-4">
            <StarRating rating={product.rating} />
            <span className="text-sm font-semibold text-gray-700">
              {product.rating}
            </span>
            <span className="text-sm text-gray-400">
              ({product.reviews.toLocaleString()} reviews)
            </span>
          </div>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-4xl font-bold text-gray-900">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <>
                <span className="text-xl text-gray-400 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
                <span className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                  Save ${(product.originalPrice - product.price).toFixed(2)}
                </span>
              </>
            )}
          </div>

          {product.colors && product.colors.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700 mb-2">Color</p>
              <div className="flex gap-3">
                {product.colors.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full border-4 transition-all ${selectedColor === color ? 'border-indigo-500' : 'border-transparent hover:scale-110'}`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select color ${color}`}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-2">Quantity</p>
            <div className="flex items-center gap-3 border border-gray-200 rounded-xl w-fit overflow-hidden">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="px-4 py-2.5 text-gray-600 hover:bg-gray-50 font-medium"
              >
                −
              </button>
              <span className="px-4 py-2.5 text-sm font-semibold min-w-[3rem] text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                className="px-4 py-2.5 text-gray-600 hover:bg-gray-50 font-medium"
              >
                +
              </button>
            </div>
          </div>

          {product.stock <= 10 && (
            <div className="flex items-center gap-2 text-amber-600 text-sm mb-4 bg-amber-50 px-3 py-2 rounded-lg">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              Only {product.stock} left in stock!
            </div>
          )}

          <div className="flex items-center gap-3 mb-3">
            <span className="text-sm text-gray-600 font-medium">Quantity:</span>
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => handleQuantityChange(-1)}
                className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors font-bold"
              >−</button>
              <span className="w-10 text-center text-sm font-semibold text-gray-900">{quantity}</span>
              <button
                onClick={() => handleQuantityChange(1)}
                className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors font-bold"
              >+</button>
            </div>
          </div>

          <div className="flex gap-3 mt-2">
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className={`flex-1 py-4 rounded-xl font-bold text-base transition-all ${adding ? 'bg-green-500 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
            >
              {adding ? '✓ Added to Cart!' : 'Add to Cart'}
            </button>
            <button
              onClick={() => toggleWishlist(productId)}
              className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center transition-all ${wishlisted ? 'border-rose-400 bg-rose-50 text-rose-500' : 'border-gray-200 hover:border-rose-300 text-gray-400'}`}
              aria-label="Toggle wishlist"
            >
              <svg
                className="w-6 h-6"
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
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-gray-100">
            {[
              { icon: '🚚', label: 'Free Shipping', sub: 'On orders over $50' },
              { icon: '↩️', label: '30-Day Returns', sub: 'Hassle free' },
              { icon: '🔒', label: 'Secure Payment', sub: '256-bit SSL' },
            ].map(b => (
              <div key={b.label} className="text-center">
                <div className="text-2xl mb-1">{b.icon}</div>
                <p className="text-xs font-semibold text-gray-700">{b.label}</p>
                <p className="text-xs text-gray-400">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      
      <div className="mt-14">
        <div className="flex border-b border-gray-200 mb-6">
          {(['description', 'specs', 'reviews'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <p className="text-gray-600 leading-relaxed max-w-2xl">
            {product.description}
          </p>
        )}
        {activeTab === 'specs' && (
          <div className="max-w-md space-y-3">
            {specs.map(({ label, value }) => (
              <div
                key={label}
                className="flex justify-between py-2 border-b border-gray-100"
              >
                <span className="text-sm text-gray-500 font-medium">
                  {label}
                </span>
                <span className="text-sm text-gray-900 font-semibold">
                  {value}
                </span>
              </div>
            ))}
          </div>
        )}
        {activeTab === 'reviews' && (
          <div className="max-w-xl space-y-4">
            {staticReviews.map(review => (
              <div key={review.name} className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900 text-sm">
                    {review.name}
                  </span>
                  <span className="text-xs text-gray-400">{review.date}</span>
                </div>
                <StarRating rating={review.rating} />
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  {review.text}
                </p>
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center">
                  <button 
                    onClick={() => handleHelpfulClick(review.name)}
                    className="text-xs font-semibold text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-1 bg-white px-3 py-1.5 rounded-md shadow-sm border border-gray-100 active:scale-95"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" /></svg>
                    Helpful ({helpfulCounts[review.name] || 0})
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Related Products
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {relatedProducts.map(p => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                className="group bg-white rounded-2xl border border-gray-100 p-3 hover:shadow-md transition-shadow"
              >
                <div className="aspect-square bg-gray-50 rounded-xl overflow-hidden mb-3">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600 line-clamp-2 mb-1">
                  {p.name}
                </p>
                <p className="text-sm font-bold text-indigo-600">
                  ${p.price.toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {recentlyViewedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {recentlyViewedProducts.map(p => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                className="group bg-white rounded-2xl border border-gray-100 p-3 hover:shadow-md transition-shadow"
              >
                <div className="aspect-square bg-gray-50 rounded-xl overflow-hidden mb-3">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="text-sm font-semibold text-gray-900 group-hover:text-indigo-600 line-clamp-2 mb-1">
                  {p.name}
                </p>
                <p className="text-sm font-bold text-indigo-600">
                  ${p.price.toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
