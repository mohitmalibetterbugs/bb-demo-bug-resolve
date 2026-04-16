export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  stock: number;
  badge?: string;
  colors?: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Wireless Noise-Cancelling Headphones',
    description:
      'Premium over-ear headphones with 30-hour battery life, adaptive noise cancellation, and crystal-clear sound. Features include wireless Bluetooth 5.2 connectivity, touch controls, and foldable design for portability.',
    price: 299,
    originalPrice: 399,
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
    category: 'Electronics',
    rating: 4.8,
    reviews: 2847,
    stock: 15,
    badge: 'Best Seller',
    colors: ['#1a1a1a', '#c0c0c0', '#1e3a5f'],
  },
  {
    id: 2,
    name: 'Smart Fitness Watch Pro',
    description:
      'Advanced fitness tracker with GPS, heart rate monitoring, SpO2 sensor, and 7-day battery. Water-resistant up to 50m. Compatible with iOS and Android.',
    price: 199,
    originalPrice: 249,
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
    category: 'Electronics',
    rating: 4.6,
    reviews: 1523,
    stock: 28,
    badge: 'New',
    colors: ['#1a1a1a', '#e8e8e8', '#2d6a4f'],
  },
  {
    id: 3,
    name: 'Leather Crossbody Bag',
    description:
      'Genuine full-grain leather crossbody bag with multiple compartments, adjustable strap, and premium brass hardware. Perfect for everyday use.',
    price: 149,
    originalPrice: 189,
    image:
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop',
    category: 'Fashion',
    rating: 4.7,
    reviews: 892,
    stock: 8,
    colors: ['#5c3d2e', '#1a1a1a', '#d4a96a'],
  },
  {
    id: 4,
    name: 'Mechanical Gaming Keyboard',
    description:
      'TKL mechanical keyboard with Cherry MX switches, per-key RGB lighting, N-key rollover, and aluminum build. Includes USB-C detachable cable.',
    price: 129,
    originalPrice: 159,
    image:
      'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400&h=400&fit=crop',
    category: 'Electronics',
    rating: 4.5,
    reviews: 3241,
    stock: 42,
    badge: 'Sale',
  },
  {
    id: 5,
    name: 'Minimalist Running Sneakers',
    description:
      'Lightweight road running shoes with React foam cushioning, breathable mesh upper, and durable rubber outsole. Engineered for speed and comfort.',
    price: 119,
    originalPrice: 140.0,
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
    category: 'Footwear',
    rating: 4.4,
    reviews: 1876,
    stock: 35,
    colors: ['#ffffff', '#1a1a1a', '#e63946'],
  },
  {
    id: 6,
    name: 'Portable Bluetooth Speaker',
    description:
      '360° surround sound speaker with 20-hour playtime, IPX7 waterproofing, and built-in microphone. Connects to two devices simultaneously.',
    price: 89,
    originalPrice: 119,
    image:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop',
    category: 'Electronics',
    rating: 4.6,
    reviews: 2109,
    stock: 20,
    badge: 'Best Seller',
    colors: ['#1a1a1a', '#e63946', '#2d6a4f'],
  },
  {
    id: 7,
    name: 'Organic Cotton Hoodie',
    description:
      'Sustainably made heavyweight cotton fleece hoodie with kangaroo pocket, adjustable drawstring, and pre-washed for softness. Available in multiple sizes.',
    price: 79,
    originalPrice: 99,
    image:
      'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400&h=400&fit=crop',
    category: 'Fashion',
    rating: 4.3,
    reviews: 654,
    stock: 50,
    colors: ['#3d405b', '#e07a5f', '#81b29a', '#f2cc8f'],
  },
  {
    id: 8,
    name: 'Stainless Steel Water Bottle',
    description:
      'Triple-insulated vacuum bottle keeps drinks cold 24h and hot 12h. BPA-free, leak-proof lid with carry loop. 32oz capacity.',
    price: 39,
    originalPrice: 49,
    image:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop',
    category: 'Lifestyle',
    rating: 4.7,
    reviews: 4521,
    stock: 100,
    badge: 'Eco Pick',
    colors: ['#2d6a4f', '#1a1a1a', '#c0c0c0', '#e63946'],
  },
  {
    id: 9,
    name: 'Wireless Charging Pad',
    description:
      '15W fast wireless charger compatible with all Qi-enabled devices. Includes overheat protection, foreign object detection, and LED indicator.',
    price: 34,
    originalPrice: 44,
    image:
      'https://images.unsplash.com/photo-1586495777744-4e6232bf2c55?w=400&h=400&fit=crop',
    category: 'Electronics',
    rating: 4.2,
    reviews: 987,
    stock: 60,
  },
  {
    id: 10,
    name: 'Ceramic Pour-Over Coffee Set',
    description:
      'Handcrafted ceramic dripper with matching server for the perfect manual brew. Includes 40 paper filters and a gooseneck spout design.',
    price: 64,
    originalPrice: 79,
    image:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop',
    category: 'Lifestyle',
    rating: 4.8,
    reviews: 432,
    stock: 18,
    badge: 'Staff Pick',
  },
  {
    id: 11,
    name: 'Merino Wool Scarf',
    description:
      'Ultra-soft 100% merino wool scarf, naturally temperature-regulating and odor-resistant. 72 inches long for versatile styling.',
    price: 54,
    originalPrice: 69,
    image:
      'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=400&h=400&fit=crop',
    category: 'Fashion',
    rating: 4.5,
    reviews: 318,
    stock: 25,
    colors: ['#8b5e52', '#3d405b', '#2d6a4f', '#1a1a1a'],
  },
  {
    id: 12,
    name: 'Smart LED Desk Lamp',
    description:
      'Adjustable color temperature (2700K-6500K), 5 brightness levels, USB-A charging port, and touch control. Memory function retains last setting.',
    price: 49,
    originalPrice: 64,
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop',
    category: 'Lifestyle',
    rating: 4.4,
    reviews: 756,
    stock: 33,
  },
];

export const CATEGORIES = [
  'All',
  'Electronics',
  'Fashion',
  'Footwear',
  'Lifestyle',
];

export function getProductById(id: number): Product | undefined {
  return PRODUCTS.find(p => p.id === id);
}

export function getProductsByCategory(category: string): Product[] {
  if (category === 'All') return PRODUCTS;
  return PRODUCTS.filter(p => p.category === category);
}
