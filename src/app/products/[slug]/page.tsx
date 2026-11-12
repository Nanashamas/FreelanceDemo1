import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { supabase, isSupabaseConfigured, mapSupabaseRowToProduct, getProductBySlug } from '@/lib/supabaseClient';
import { PRODUCTS } from '@/data/products';
import { Product } from '@/types/product';
import PDPClient from './PDPClient';
import DeliveryTicker from '@/components/layout/DeliveryTicker';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import WishlistDrawer from '@/components/wishlist/WishlistDrawer';
import AuthModal from '@/components/auth/AuthModal';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

// 1. توليد المسارات الثابتة مع حماية تامة ضد أخطاء الـ Objects والـ null
export async function generateStaticParams() {
  const storeSlug = process.env.NEXT_PUBLIC_STORE_SLUG || 'shoes-demo';

  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase
        .from('products')
        .select('slug, id')
        .eq('store_slug', storeSlug);

      if (data && Array.isArray(data)) {
        return data
          .map((item) => {
            const val = item.slug || item.id;
            return val ? { slug: String(val).trim() } : null;
          })
          .filter((item): item is { slug: string } => item !== null && item.slug.length > 0);
      }
    } catch (err) {
      console.warn('generateStaticParams fallback to local products:', err);
    }
  }

  return PRODUCTS.map((product) => ({
    slug: String(product.slug),
  }));
}

// 2. الميتا داتا الخاصة بالمتجر
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Product Not Found | Rahik Silk',
    };
  }

  return {
    title: `${product.name} | Rahik Silk`,
    description: product.description || `${product.name} - Handcrafted silk & modal scarves`,
    openGraph: {
      title: `${product.name} | Rahik Silk`,
      description: product.description || '',
      images: product.images?.flat ? [{ url: product.images.flat }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const storeSlug = process.env.NEXT_PUBLIC_STORE_SLUG || 'shoes-demo';
  const { slug } = await params;

  let product: Product | null = null;
  let instagramData: {
    handle: string;
    url: string;
    posts: Array<{
      id?: number | string;
      img?: string;
      src?: string;
      link?: string;
      alt?: string;
    }>;
  } = {
    handle: '@rahiksilk',
    url: 'https://instagram.com',
    posts: [],
  };

  if (isSupabaseConfigured) {
    try {
      // جلب إعدادات الإنستغرام الخاصة بالمتجر للـ Footer
      const { data: settingsData } = await supabase
        .from('site_settings')
        .select('key, value')
        .eq('store_slug', storeSlug);

      if (settingsData && settingsData.length > 0) {
        const igRecord = settingsData.find((s) => s.key === 'instagram_posts')?.value;
        if (igRecord) {
          let parsedIg = igRecord;
          if (typeof parsedIg === 'string') {
            try {
              parsedIg = JSON.parse(parsedIg);
            } catch (err) {
              console.error('Failed to parse instagram_posts JSON string:', err);
            }
          }

          if (Array.isArray(parsedIg)) {
            instagramData.posts = parsedIg;
          } else if (typeof parsedIg === 'object' && parsedIg !== null) {
            instagramData = {
              handle: parsedIg.handle || instagramData.handle,
              url: parsedIg.url || instagramData.url,
              posts: Array.isArray(parsedIg.posts) ? parsedIg.posts : [],
            };
          }
        }
      }

      // 3. جلب المنتج سواء كان الرابط slug أو UUID
      let { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('store_slug', storeSlug)
        .eq('slug', slug)
        .maybeSingle();

      if (!data && !error) {
        const idQuery = await supabase
          .from('products')
          .select('*')
          .eq('store_slug', storeSlug)
          .eq('id', slug)
          .maybeSingle();
        data = idQuery.data;
      }

      if (data) {
        product = mapSupabaseRowToProduct(data);
      }
    } catch (err) {
      console.error(`Error querying product [${slug}] from Supabase:`, err);
    }
  }

  if (!product) {
    product = PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
  }

  if (!product) {
    notFound();
  }

  // 4. جلب المنتجات ذات الصلة لنفس المتجر فقط (You may also like)
  let relatedProducts: Product[] = [];
  if (isSupabaseConfigured) {
    try {
      const { data: relData } = await supabase
        .from('products')
        .select('*')
        .eq('store_slug', storeSlug)
        .neq('id', product.id)
        .limit(4);

      if (relData && relData.length > 0) {
        relatedProducts = relData.map(mapSupabaseRowToProduct);
      }
    } catch (err) {
      console.error('Error fetching related products from Supabase:', err);
    }
  }

  if (relatedProducts.length === 0) {
    relatedProducts = PRODUCTS.filter((p) => p.id !== product!.id && p.slug !== slug).slice(0, 4);
  }

  return (
    <>
      <DeliveryTicker />
      <Header />
      <PDPClient product={product} relatedProducts={relatedProducts} />
      <Footer instagramData={instagramData} />
      <CartDrawer />
      <WishlistDrawer />
      <AuthModal />
    </>
  );
}