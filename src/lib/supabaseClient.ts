import { createClient } from '@supabase/supabase-js';
import { Product } from '@/types/product';
import { PRODUCTS } from '@/data/products';

const rawSupabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
// Automatically sanitize URL by stripping /rest/v1 or trailing slashes
const supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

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
    row.is_in_stock !== undefined
      ? Boolean(row.is_in_stock)
      : row.in_stock !== undefined
        ? Boolean(row.in_stock)
        : currentInventory > 0;

  // Resolve product title
  const productName = row.title || row.name || 'Alsirat Silk Scarf';
  const productNameAr = row.title_ar || row.name_ar || undefined;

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
        id: `${row.slug}-std`,
        nameEn: 'Standard Edition',
        nameAr: productNameAr || 'النسخة القياسية',
        colorCode: '#a29376',
        stock: currentInventory,
        image: flatImg,
      },
    ];
  }

  // Parse care instructions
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

  if (careInstructions.length === 0) {
    careInstructions = [
      '100% Pure Mulberry Silk',
      'Hand-rolled hem',
      'Dry clean or delicate cold hand wash with silk detergent',
    ];
  }

  const composition = row.fabric || row.composition || '100% Silk Twill';
  const dimensions = row.dimensions || '145 cm';
  const origin = row.origin || 'Made in Turkey';
  const description =
    row.description ||
    `${dimensions} ${composition}, ${origin}. Hand-rolled hem silk foulard with elegant drape and luxurious finish.`;

  return {
    id: String(row.id), // Genuine Supabase UUID
    slug: row.slug,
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
    featured: row.is_featured !== undefined ? Boolean(row.is_featured) : Boolean(row.featured),
    newArrival: row.is_new_arrival !== undefined ? Boolean(row.is_new_arrival) : Boolean(row.new_arrival),
    hotSale: row.is_hot_sale !== undefined ? Boolean(row.is_hot_sale) : Boolean(row.hot_sale),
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

// Fetch single product by slug
export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured) {
    return PRODUCTS.find((p) => p.slug === slug) || null;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      const fallback = PRODUCTS.find((p) => p.slug === slug);
      return fallback || null;
    }

    return mapSupabaseRowToProduct(data);
  } catch (err) {
    console.error(`Error fetching product [${slug}] from Supabase:`, err);
    return PRODUCTS.find((p) => p.slug === slug) || null;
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
