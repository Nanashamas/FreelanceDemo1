import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { supabase, isSupabaseConfigured, mapSupabaseRowToProduct } from '@/lib/supabaseClient';
import { PRODUCTS } from '@/data/products';
import { Product } from '@/types/product';
import ProductCard from '@/components/product/ProductCard';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import DeliveryTicker from '@/components/layout/DeliveryTicker';
import CartDrawer from '@/components/cart/CartDrawer';
import WishlistDrawer from '@/components/wishlist/WishlistDrawer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface ProductsPageProps {
  searchParams: Promise<{ filter?: string; category?: string }>;
}

export default async function ProductsCatalogPage({ searchParams }: ProductsPageProps) {
  const storeSlug = process.env.NEXT_PUBLIC_STORE_SLUG || 'shoes-demo';
  const resolvedParams = await searchParams;
  const filter = resolvedParams?.filter;

  let allProducts: Product[] = [];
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

      const { data: dbProducts, error } = await supabase
        .from('products')
        .select('*')
        .eq('store_slug', storeSlug)
        .order('created_at', { ascending: false });

      if (!error && dbProducts && dbProducts.length > 0) {
        allProducts = dbProducts.map(mapSupabaseRowToProduct);
      }
    } catch (err) {
      console.error('Error fetching products from Supabase:', err);
    }
  }

  if (allProducts.length === 0) {
    allProducts = PRODUCTS;
  }

  let displayedProducts = allProducts;
  let pageTitle = 'OUR SIGNATURE SCARVES';
  let pageSubtitle = 'Explore our full artisanal collection of handcrafted silk & modal scarves';

  if (filter === 'new-arrivals') {
    displayedProducts = allProducts.filter((p: any) =>
      Boolean(p.is_new_arrival ?? p.newArrival ?? p.new_arrival)
    );
    pageTitle = 'NEW ARRIVALS';
  } else if (filter === 'hot-sales') {
    displayedProducts = allProducts.filter((p: any) =>
      Boolean(p.is_hot_sale ?? p.hotSale ?? p.hot_sale)
    );
    pageTitle = 'HOT SALES';
  }

  return (
    <>
      <DeliveryTicker />
      <Header />

      <main className="min-h-screen bg-white py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* سهم الرجوع الأنيق BACK TO HOME */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-stone-500 hover:text-primary transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 text-stone-400 group-hover:text-primary" />
            <span>BACK TO HOME</span>
          </Link>
        </div>

        {/* ترويسة الصفحة */}
        <div className="text-center mb-14">
          <span className="text-xs font-semibold tracking-[0.25em] text-primary uppercase">
            COLLECTION
          </span>
          <h1 className="font-serif text-3xl md:text-5xl font-light text-stone-900 tracking-wider mt-1 uppercase">
            {pageTitle}
          </h1>
          <div className="w-16 h-0.5 bg-primary mx-auto mt-3" />
          <p className="text-xs md:text-sm text-stone-500 max-w-lg mx-auto mt-3 font-light">
            {pageSubtitle}
          </p>
        </div>

        {/* شبكة بـ 3 أعمدة كبيرة وفخمة على اللابتوب (و2 على الموبايل) */}
        {displayedProducts.length === 0 ? (
          <div className="text-center py-24 text-stone-400 font-light">
            No scarves found matching this selection.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-x-8 gap-y-14">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <Footer instagramData={instagramData} />
      <CartDrawer />
      <WishlistDrawer />
    </>
  );
}