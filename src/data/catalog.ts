export interface ShirtColor {
  id: string;
  name: string;
  hex: string;
}

export interface DesignPreset {
  id: string;
  title: string;
  collection: string;
  priceInr: number;
  compareAtInr: number;
  tagline: string;
  defaultColorId: string;
  productUrl: string;
}

export interface StoreProduct {
  id: string;
  title: string;
  category: 'Paws & Puns' | 'Best Sellers' | 'Festive Drop' | 'Kids';
  priceInr: number;
  compareAtInr: number;
  imageUrl: string;
  productUrl: string;
  badge?: string;
  fabricNote: string;
  sizes: string[];
}

export const BRAND_VIDEO_URL = `${import.meta.env.BASE_URL}assets/d14fbe07e38245369f95ce46ce4d3067.mp4`;
export const HERO_POSTER_URL = `${import.meta.env.BASE_URL}assets/Web_poster.png`;
export const COMBO_BANNER_URL = `${import.meta.env.BASE_URL}assets/Buy_3.png`;

export const SHIRT_COLORS: ShirtColor[] = [
  { id: 'onyx', name: 'Matte Onyx', hex: '#14171f' },
  { id: 'cloud', name: 'Cloud Cream', hex: '#f4f1ea' },
  { id: 'sky', name: 'Cocoberry Sky', hex: '#cbeafe' },
  { id: 'bottle-green', name: 'Bottle Green', hex: '#16382b' },
  { id: 'sage', name: 'Matcha Sage', hex: '#8ba896' },
  { id: 'espresso', name: 'Roast Brown', hex: '#3e2c24' },
];

export const DESIGN_PRESETS: DesignPreset[] = [
  {
    id: 'paws-puns',
    title: 'Weekend Vibes: "Do Not Disturb" Cat Tee',
    collection: 'Paws & Puns',
    priceInr: 899,
    compareAtInr: 1299,
    tagline: '100% matte cotton • Classic black cat graphic tee',
    defaultColorId: 'onyx',
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-t-shirt-8',
  },
  {
    id: 'caffeine-club',
    title: 'Cute Cat & Coffee Quote Relaxed Tee',
    collection: 'The Caffeine Club',
    priceInr: 899,
    compareAtInr: 1299,
    tagline: '100% matte cotton • Relaxed cat & coffee illustration',
    defaultColorId: 'cloud',
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-t-shirt-9',
  },
  {
    id: 'gym-vibe',
    title: 'Funny Introvert Cat Streetwear Tee',
    collection: 'Best Sellers',
    priceInr: 899,
    compareAtInr: 1299,
    tagline: '100% matte cotton • Streetwear unisex classic crew',
    defaultColorId: 'espresso',
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-t-shirt-7',
  },
  {
    id: 'stadium-spirit',
    title: 'Vintage Cat Purr Radio Graphic Tee',
    collection: 'Signature Series',
    priceInr: 899,
    compareAtInr: 1299,
    tagline: '100% matte cotton • Vintage Purr Radio illustration',
    defaultColorId: 'bottle-green',
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-tee',
  },
];

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'do-not-disturb',
    title: 'Weekend Vibes: "Do Not Disturb" Cat Tee',
    category: 'Paws & Puns',
    priceInr: 899,
    compareAtInr: 1299,
    imageUrl: `${import.meta.env.BASE_URL}assets/Do_Not_Disturb_-classic_black_cat_T-shirt.png`,
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-t-shirt-8',
    badge: 'Best Seller',
    fabricNote: '100% Matte Combed Cotton • Unisex Relaxed Crew',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
  },
  {
    id: 'introvert-cat',
    title: 'Funny Introvert Cat Streetwear Tee',
    category: 'Best Sellers',
    priceInr: 899,
    compareAtInr: 1299,
    imageUrl: `${import.meta.env.BASE_URL}assets/Black-funny-introvert-cat-graphic-tee-mockup_png.png`,
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-t-shirt-7',
    badge: 'Trending',
    fabricNote: '100% Matte Cotton • Streetwear Fit',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
  },
  {
    id: 'cat-coffee',
    title: 'Cute Cat & Coffee Quote Relaxed Tee',
    category: 'Paws & Puns',
    priceInr: 899,
    compareAtInr: 1299,
    imageUrl: `${import.meta.env.BASE_URL}assets/Off_white-cat.png`,
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-t-shirt-9',
    badge: 'Fan Favorite',
    fabricNote: '100% Matte Cotton • Off-White Edition',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
  },
  {
    id: 'purr-radio',
    title: 'Vintage Cat Purr Radio Graphic Tee',
    category: 'Best Sellers',
    priceInr: 899,
    compareAtInr: 1299,
    imageUrl: `${import.meta.env.BASE_URL}assets/Black_tee-heart-radio-cat-purr-retro-tshirt-mockup_jpg.png`,
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-tee',
    badge: 'Signature',
    fabricNote: '100% Matte Cotton • Retro Print',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
  },
  {
    id: 'whatever-cat',
    title: '"Whatever" Funny Cat Lover Unisex Tee',
    category: 'Paws & Puns',
    priceInr: 899,
    compareAtInr: 1299,
    imageUrl: `${import.meta.env.BASE_URL}assets/Unisex_T-ShirtXSSMLXL2XL3XL4XL5XL6XL7XL_-_8.png`,
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-t-shirt-whatever-1',
    fabricNote: '100% Matte Cotton • Pet Graphic Series',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
  },
  {
    id: 'lovemix-tee',
    title: 'Unisex Classic Crew Tee — Lovemix',
    category: 'Best Sellers',
    priceInr: 899,
    compareAtInr: 1299,
    imageUrl: `${import.meta.env.BASE_URL}assets/LoveMix_-_1.png`,
    productUrl: 'https://www.cocoberrys.com/products/unisex-classic-crew-tee-lovemix-1',
    fabricNote: '100% Matte Cotton • Everyday Classic',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
  },
  {
    id: 'christmas-cat-star',
    title: 'Christmas Cat "In My House, I’m the Star" Tee',
    category: 'Festive Drop',
    priceInr: 899,
    compareAtInr: 1299,
    imageUrl: `${import.meta.env.BASE_URL}assets/Untitled_design_cf56b756-778b-4d35-bfdf-71c6d638f00c.png`,
    productUrl:
      'https://www.cocoberrys.com/products/christmas-cat-in-my-house-i-m-the-star-unisex-crew-t-shirt',
    badge: 'Limited Drop',
    fabricNote: '100% Matte Cotton • Holiday Edition',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
  },
  {
    id: 'ho-ho-ho',
    title: 'Ho Ho Ho Christmas Vibes Crew Tee',
    category: 'Festive Drop',
    priceInr: 899,
    compareAtInr: 1299,
    imageUrl: `${import.meta.env.BASE_URL}assets/Ho_ho_ho-_black_Christmas_tee.png`,
    productUrl: 'https://www.cocoberrys.com/products/ho-ho-ho-christmas-vibes-t-shirt',
    fabricNote: '100% Matte Cotton • Festive Black',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
  },
  {
    id: 'kids-nutcracker',
    title: 'Cute Christmas Nutcracker Kids Tee',
    category: 'Kids',
    priceInr: 699,
    compareAtInr: 999,
    imageUrl: `${import.meta.env.BASE_URL}assets/Off_white-the-son-of-a-nutcracker-christmas-graphic-tee_png.png`,
    productUrl:
      'https://www.cocoberrys.com/products/cute-christmas-nutcracker-kids-t-shirt-holiday-graphic-tee',
    badge: 'Kids',
    fabricNote: 'Ultra-Soft Combed Cotton • Kids Unisex',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
  },
  {
    id: 'kids-penguin',
    title: 'Penguin & Reindeer Holiday Kids Tee',
    category: 'Kids',
    priceInr: 699,
    compareAtInr: 999,
    imageUrl:
      `${import.meta.env.BASE_URL}assets/Bottlegreen-my-kind-of-christmas-company-reindeer-penguin-graphic-tee_png.png`,
    productUrl:
      'https://www.cocoberrys.com/products/my-kind-of-christmas-company-unisex-kids-t-shirt-cute-reindeer-holiday-tee-for-boys-girls',
    badge: 'Kids',
    fabricNote: 'Ultra-Soft Combed Cotton • Bottle Green',
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-12Y'],
  },
];
