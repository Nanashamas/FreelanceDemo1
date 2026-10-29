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

interface PageProps {
  params: Promise<{ slug: string }>;
}


export async function generateStaticParams() {
  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase.from('products').select('slug');
      if (data && data.length > 0) {
        return data.map((item) => ({
          slug: item.slug,
        }));
      }
    } catch {
      // fallback
    }
  }

  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Product Not Found | Rosalie Foulard',
    };
  }

  return {
    title: `${product.name} — Pure Silk Scarf | Rosalie Foulard`,
    description: `${product.name} - ${product.dimensions}, ${product.composition}, ${product.origin}. ${product.description}`,
    openGraph: {
      title: `${product.name} — 100% Pure Silk Foulard`,
      description: product.description,
      images: [{ url: product.images.flat }],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;

  // 1. Query live products table from Supabase where slug matches URL param
  let product: Product | null = null;

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('slug', slug)
        .single();

      if (data && !error) {
        product = mapSupabaseRowToProduct(data);
      }
    } catch (err) {
      console.error(`Error querying product [${slug}] from Supabase:`, err);
    }
  }

  // Fallback to local catalog if not configured or record not found
  if (!product) {
    product = PRODUCTS.find((p) => p.slug === slug) || null;
  }

  if (!product) {
    notFound();
  }

  // 2. Query related products from Supabase
  let relatedProducts: Product[] = [];
  if (isSupabaseConfigured) {
    try {
      const { data: relData } = await supabase
        .from('products')
        .select('*')
        .neq('slug', slug)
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
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <AuthModal />
    </>
  );
}
