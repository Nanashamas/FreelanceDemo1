import { createClient } from '@supabase/supabase-js';
import { Product } from '@/types/product';
import { PRODUCTS } from '@/data/products';

const rawSupabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
// Automatically sanitize URL by stripping /rest/v1 or trailing slashes
const supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
const storeSlug = process.env.NEXT_PUBLIC_STORE_SLUG || 'shoes-demo';

// Safely determine if real Supabase credentials are configured
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('placeholder') &&
    !supabaseAnonKey.includes('placeholder') &&
    supabaseUrl.startsWith('http')
);

// Fallback dummy URL and Key to avoid runtime crash during Next.js SSR build
const clientUrl = isSupabaseConfigured ? supabaseUrl : 'https://dummy-project.supabase.co';
const clientKey = isSupabaseConfigured ? supabaseAnonKey : 'dummy-anon-key';

export const supabase = createClient(clientUrl, clientKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Helper to safely parse boolean flags across different column names
function parseFlag(...values: any[]): boolean {
  return values.some((v) => v === true || v === 'true' || v === 'TRUE' || v === 1);
}

// Map Supabase snake_case row to frontend Product type (supports both schemas)
export function mapSupabaseRowToProduct(row: any): Product {
  // Parse images safely from JSON object or individual column strings
  let imagesObj: { flat?: string; model?: string; zoom?: string } = {};
  if (typeof row.images === 'string') {
    try {
      imagesObj = JSON.parse(row.images);
    } catch {
      imagesObj = {};
    }
  } else if (row.images && typeof row.images === 'object') {
    imagesObj = row.images;
  }

  const flatImg =
    row.image_flat ||
    (imagesObj.flat && imagesObj.flat.trim() !== '' ? imagesObj.flat : null) ||
    row.image_model ||
    '/images/products/phoenix-flat.webp';

  const modelImg =
    row.image_model ||
    (imagesObj.model && imagesObj.model.trim() !== '' ? imagesObj.model : null) ||
    flatImg ||
    '/images/products/phoenix-model.webp';

  const zoomImg =
    row.image_zoom ||
    imagesObj.zoom ||
    modelImg ||
    flatImg;

  // Resolve inventory and stock
  const currentInventory = Number(
    row.stock_quantity !== undefined && row.stock_quantity !== null
      ? row.stock_quantity
      : row.inventory !== undefined && row.inventory !== null
        ? row.inventory
        : 10
  );

  const inStock =
    row.is_in_stock !== undefined && row.is_in_stock !== null
      ? Boolean(row.is_in_stock)
      : row.in_stock !== undefined && row.in_stock !== null
        ? Boolean(row.in_stock)
        : currentInventory > 0;

  // 1. عنوان المنتج
  const productName = row.title || row.name;
  const productNameAr = row.title_ar || row.name_ar || undefined;

  // 2. معالجة الـ Slug لمنع ظهور /products/undefined
  const resolvedSlug =
    row.slug && String(row.slug).trim() !== ''
      ? String(row.slug).trim()
      : String(row.id);

  // Parse variants safely
  let variants: any[] = [];
  if (typeof row.variants === 'string') {
    try {
      variants = JSON.parse(row.variants);
    } catch {
      variants = [];
    }
  } else if (Array.isArray(row.variants)) {
    variants = row.variants;
  }

  if (!Array.isArray(variants) || variants.length === 0) {
    variants = [
      {
        id: `${resolvedSlug}-std`,
        nameEn: 'Standard Edition',
        nameAr: productNameAr || 'النسخة القياسية',
        colorCode: '#1A1A1A',
        stock: currentInventory,
        image: flatImg,
      },
    ];
  }

  // 3. تعليمات العناية
  let careInstructions: string[] = [];
  if (typeof row.care_instructions === 'string') {
    try {
      careInstructions = JSON.parse(row.care_instructions);
    } catch {
      careInstructions = [];
    }
  } else if (Array.isArray(row.care_instructions)) {
    careInstructions = row.care_instructions;
  }

  // 4. تفاصيل القماش والأبعاد
  const composition = row.fabric || row.composition || '';
  const dimensions = row.dimensions || '';
  const origin = row.origin || '';
  const description = row.description || '';

  return {
    id: String(row.id),
    slug: resolvedSlug,
    name: productName,
    nameAr: productNameAr,
    price: Number(row.price || 0),
    originalPrice: row.original_price ? Number(row.original_price) : undefined,
    dimensions,
    origin,
    composition,
    description,
    descriptionAr: row.description_ar || undefined,
    inStock,
    inventory: currentInventory,
    images: {
      flat: flatImg,
      model: modelImg,
      zoom: zoomImg,
    },
    variants,
    careInstructions,
    category: row.category || 'classic',
    featured: parseFlag(row.is_featured, row.featured),
    newArrival: parseFlag(row.is_new_arrival, row.new_arrival, row.newArrival),
    hotSale: parseFlag(row.is_hot_sale, row.hot_sale, row.hotSale),
    rating: Number(row.rating || 4.9),
    reviewsCount: Number(row.reviews_count || 24),
  };
}

// Fetch all products from Supabase with fallback to local seed data
export async function getProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured) {
    return PRODUCTS;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('store_slug', storeSlug)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      console.warn('Supabase products fetch returned empty or error, falling back to local catalog:', error?.message);
      return PRODUCTS;
    }

    return data.map(mapSupabaseRowToProduct);
  } catch (err) {
    console.error('Error fetching products from Supabase:', err);
    return PRODUCTS;
  }
}

// Fetch single product by slug or id
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured) {
    return PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
  }

  try {
    // 1. البحث عبر الـ slug أولاً
    let { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('store_slug', storeSlug)
      .eq('slug', slug)
      .maybeSingle();

    // 2. إذا لم يعثر عليه بالـ slug، ابحث عبر الـ id (UUID)
    if (!data && !error) {
      const idLookup = await supabase
        .from('products')
        .select('*')
        .eq('store_slug', storeSlug)
        .eq('id', slug)
        .maybeSingle();
      data = idLookup.data;
      error = idLookup.error;
    }

    if (error || !data) {
      const fallback = PRODUCTS.find((p) => p.slug === slug || p.id === slug);
      return fallback || null;
    }

    return mapSupabaseRowToProduct(data);
  } catch (err) {
    console.error(`Error fetching product [${slug}] from Supabase:`, err);
    return PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
  }
}

// Upload product image to Supabase Storage bucket 'product-images'
export async function uploadProductImage(file: File, path: string): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  try {
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) {
      console.error('Error uploading product image:', uploadError);
      return null;
    }

    const { data } = supabase.storage.from('product-images').getPublicUrl(path);
    return data.publicUrl;
  } catch (err) {
    console.error('Failed to upload image:', err);
    return null;
  }
}