export interface Variant {
  id: string;
  nameEn: string;
  nameAr: string;
  colorCode?: string;
  stock: number;
  image?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  nameAr?: string;
  price: number;
  originalPrice?: number;
  dimensions: string;
  origin: string;
  composition: string;
  description: string;
  descriptionAr?: string;
  inStock: boolean;
  inventory: number;
  images: {
    flat: string;
    model: string;
    zoom?: string;
  };
  variants: Variant[];
  careInstructions: string[];
  category?: 'classic' | 'floral' | 'artisan' | 'heritage';
  featured?: boolean;
  newArrival?: boolean;
  hotSale?: boolean;
  rating: number;
  reviewsCount: number;
}

export interface CartItem {
  product: Product;
  selectedVariant: Variant;
  quantity: number;
}

export interface ShippingZone {
  id: string;
  code: string;
  name: string;
  nameAr: string;
  rate: number;
  estimatedDays: string;
  badgeText: string;
}
