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

// 1. توليد المسارات الثابتة مع حماية تامة ضد أخطاء الـ Objects والـ null
export async function generateStaticParams() {
  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase.from('products').select('slug, id');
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

// 2. الميتا داتا بدون نصوص الشالات والحرير القديمة
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Product Not Found | Shoes Shop',
    };
  }

  return {
    title: `${product.name} | Shoes Shop`,
    description: product.description || `${product.name} - Elegant footwear collection`,
    openGraph: {
      title: `${product.name} | Elegant Footwear`,
      description: product.description || '',
      images: product.images?.flat ? [{ url: product.images.flat }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;

  // 3. جلب المنتج سواء كان الرابط slug أو UUID لإنهاء خطأ 404
  let product: Product | null = null;

  if (isSupabaseConfigured) {
    try {
      // نبحث بالـ slug أولاً
      let { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      // إذا لم يجد نتيجة بالـ slug (مثل حالة الـ ID في الرابط)، نبحث بالـ id
      if (!data && !error) {
        const idQuery = await supabase
          .from('products')
          .select('*')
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

  // في حال لم يكن السيرفر مربوطاً أو لم يعثر على السطر
  if (!product) {
    product = PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
  }

  // إذا تعذر العثور على المنتج نهائياً
  if (!product) {
    notFound();
  }

  // 4. جلب المنتجات ذات الصلة بناءً على الـ ID لتجنب مشاكل الـ slug الفارغ
  let relatedProducts: Product[] = [];
  if (isSupabaseConfigured) {
    try {
      const { data: relData } = await supabase
        .from('products')
        .select('*')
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
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <AuthModal />
    </>
  );
}