import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import DeliveryTicker from '@/components/layout/DeliveryTicker';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/product/ProductCard';
import CartDrawer from '@/components/cart/CartDrawer';
import WishlistDrawer from '@/components/wishlist/WishlistDrawer';
import AuthModal from '@/components/auth/AuthModal';
import { supabase, isSupabaseConfigured, mapSupabaseRowToProduct } from '@/lib/supabaseClient';
import { PRODUCTS } from '@/data/products';
import { Product } from '@/types/product';
import { STORE_FEATURES } from '@/config/features';
import { ArrowRight } from 'lucide-react';

// إجبار Next.js على جلب البيانات الحية دائماً ومنع تخزين كاش قديم
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  let productsList: Product[] = [];
  let heroSettings = {
    image_url: '/images/hero/hero-banner.webp',
    tag: 'Artisanal Turkish Silk • 145 cm',
    title: 'Pure Silk Heritage',
    subtitle: 'Haute Élégançe',
    description: 'Discover timeless artistry and handcrafted Bursa silk foulards.',
    button_text: 'SHOP NOW',
    button_link: '#our-scarves',
  };

  // إعدادات الإنستغرام الافتراضية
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
    handle: '@rosalie.foulard.lb',
    url: 'https://instagram.com/rosalie.foulard.lb',
    posts: [],
  };

  if (isSupabaseConfigured) {
    try {
      const { data: settingsData, error: settingsError } = await supabase
        .from('site_settings')
        .select('key, value');

      if (settingsError) {
        console.error('Supabase settings query error:', settingsError);
      }

      if (settingsData && settingsData.length > 0) {
        // 1. جلب إعدادات الهيرو بانر
        const heroRecord = settingsData.find((s) => s.key === 'hero_banner')?.value;
        if (heroRecord) {
          const parsedHero = typeof heroRecord === 'string' ? JSON.parse(heroRecord) : heroRecord;
          heroSettings = { ...heroSettings, ...parsedHero };
        }

        // 2. جلب إعدادات الإنستغرام بمرونة وأمان كامل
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
    } catch (e) {
      console.error('Could not load site_settings from Supabase:', e);
    }

    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && products && products.length > 0) {
      productsList = products.map(mapSupabaseRowToProduct);
    }
  }

  if (productsList.length === 0) {
    productsList = PRODUCTS;
  }

  // جميع المنتجات لقسم OUR SCARVES
  const ourScarves = productsList;

  // فلاتر الأقسام الصارمة
  const newArrivals = productsList.filter(
    (p: any) => Boolean(p.is_new_arrival ?? p.newArrival ?? p.new_arrival)
  );

  const hotSales = productsList.filter(
    (p: any) => Boolean(p.is_hot_sale ?? p.hotSale ?? p.hot_sale)
  );

  return (
    <>
      <DeliveryTicker />
      <Header />

      <main className="flex-1 bg-white">
        {/* 1. Hero Editorial Banner */}
        <section className="relative w-full min-h-[520px] md:min-h-[640px] lg:min-h-[720px] bg-white overflow-hidden flex items-center border-b border-stone-100">
          <div className="absolute inset-0 z-0">
            <Image
              src={heroSettings.image_url}
              alt={heroSettings.title}
              fill
              priority
              className="object-cover object-center lg:object-[center_35%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/20 to-transparent lg:from-black/40" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full flex items-end">
            <div className="max-w-xl text-white space-y-3.5 drop-shadow-md">
              <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-semibold tracking-widest uppercase">
                {heroSettings.tag}
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light tracking-wide text-white leading-tight">
                {heroSettings.title}
              </h1>
              <p className="text-lg sm:text-xl font-light text-white/95 tracking-wide">
                {heroSettings.subtitle}
              </p>
              <p className="text-sm text-white/85 font-light max-w-md leading-relaxed">
                {heroSettings.description}
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <a
                  href={heroSettings.button_link}
                  className="px-9 py-3.5 rounded-none bg-primary hover:bg-[#88795c] active:bg-[#4D0026] text-[#fefefb] text-xs font-semibold tracking-[0.25em] uppercase transition-all shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-95"
                >
                  {heroSettings.button_text}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Section: "OUR SCARVES" */}
        <section id="our-scarves" className="py-16 md:py-20 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                {/* <span className="text-[11px] font-semibold tracking-[0.25em] text-primary uppercase block mb-1">
                  SIGNATURE COLLECTION
                </span> */}
                <h2 className="font-serif text-2xl md:text-4xl font-light text-dark tracking-wider uppercase">
                  OUR SCARVES
                </h2>
              </div>
              <Link
                href="/products"
                className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-stone-700 hover:text-primary transition-colors uppercase shrink-0"
              >
                <span>SEE ALL</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="flex overflow-x-auto pb-4 gap-4 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:pb-0">
              {ourScarves.map((product, idx) => (
                <div
                  key={product.id}
                  className={`min-w-[70vw] sm:min-w-[45vw] snap-start shrink-0 ${
                    idx >= 4 ? 'md:hidden' : 'md:min-w-0 md:shrink'
                  }`}
                >
                  <ProductCard product={product} priority={idx < 4} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Section: "NEW ARRIVALS" (Seamless canvas with subtle luxury divider) */}
        {newArrivals.length > 0 && (
          <section id="new-arrivals" className="py-16 md:py-20 bg-white border-t border-stone-100 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  {/* <span className="text-[11px] font-semibold tracking-[0.25em] text-accent uppercase block mb-1">
                    FRESH OFF THE LOOM
                  </span> */}
                  <h2 className="font-serif text-2xl md:text-4xl font-light text-dark tracking-wider uppercase">
                    NEW ARRIVALS
                  </h2>
                </div>
                <Link
                  href="/products?filter=new-arrivals"
                  className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-stone-700 hover:text-primary transition-colors uppercase shrink-0"
                >
                  <span>SEE ALL</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex overflow-x-auto pb-4 gap-4 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:pb-0">
                {newArrivals.map((product, idx) => (
                  <div
                    key={product.id}
                    className={`min-w-[70vw] sm:min-w-[45vw] snap-start shrink-0 ${
                      idx >= 4 ? 'md:hidden' : 'md:min-w-0 md:shrink'
                    }`}
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. Section: "HOT SALES" (Seamless canvas with subtle luxury divider) */}
        {hotSales.length > 0 && (
          <section id="hot-sales" className="py-16 md:py-20 bg-white border-t border-stone-100 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  {/* <span className="text-[11px] font-semibold tracking-[0.25em] text-primary uppercase block mb-1">
                    CLIENT FAVORITES
                  </span> */}
                  <h2 className="font-serif text-2xl md:text-4xl font-light text-dark tracking-wider uppercase">
                    HOT SALES
                  </h2>
                </div>
                <Link
                  href="/products?filter=hot-sales"
                  className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-stone-700 hover:text-primary transition-colors uppercase shrink-0"
                >
                  <span>SEE ALL</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex overflow-x-auto pb-4 gap-4 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:pb-0">
                {hotSales.map((product, idx) => (
                  <div
                    key={`hot-${product.id}`}
                    className={`min-w-[70vw] sm:min-w-[45vw] snap-start shrink-0 ${
                      idx >= 4 ? 'md:hidden' : 'md:min-w-0 md:shrink'
                    }`}
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 5. Footer with dynamic instagram settings */}
      <Footer instagramData={instagramData} />

      <CartDrawer />
      <WishlistDrawer />
      {STORE_FEATURES?.enableAuth && <AuthModal />}
    </>
  );
}




// import React from 'react';
// import Image from 'next/image';
// import Link from 'next/link';
// import DeliveryTicker from '@/components/layout/DeliveryTicker';
// import Header from '@/components/layout/Header';
// import Footer from '@/components/layout/Footer';
// import ProductCard from '@/components/product/ProductCard';
// import CartDrawer from '@/components/cart/CartDrawer';
// import WishlistDrawer from '@/components/wishlist/WishlistDrawer';
// import AuthModal from '@/components/auth/AuthModal';
// import { supabase, isSupabaseConfigured, mapSupabaseRowToProduct } from '@/lib/supabaseClient';
// import { PRODUCTS } from '@/data/products';
// import { Product } from '@/types/product';
// import { STORE_FEATURES } from '@/config/features';
// import { ArrowRight } from 'lucide-react';

// export default async function HomePage() {
//   let productsList: Product[] = [];
//   let heroSettings = {
//     image_url: '/images/hero/hero-banner.webp',
//     tag: 'Artisanal Turkish Silk • 145 cm',
//     title: 'Pure Silk Heritage',
//     subtitle: 'Haute Élégançe',
//     description: 'Discover timeless artistry and handcrafted Bursa silk foulards.',
//     button_text: 'SHOP NOW',
//     button_link: '#our-scarves',
//   };
//   let instagramPosts: any[] = [];

//   if (isSupabaseConfigured) {
//     // 1. جلب إعدادات الهيرو والإنستغرام معاً من Supabase site_settings
//     try {
//       const { data: settingsData } = await supabase
//         .from('site_settings')
//         .select('key, value');

//       if (settingsData) {
//         const heroBannerRecord = settingsData.find((s) => s.key === 'hero_banner')?.value;
//         if (heroBannerRecord) {
//           heroSettings = { ...heroSettings, ...heroBannerRecord };
//         }

//         const igRecord = settingsData.find((s) => s.key === 'instagram_posts')?.value;
//         if (igRecord && Array.isArray(igRecord)) {
//           instagramPosts = igRecord;
//         }
//       }
//     } catch (e) {
//       console.warn('Could not load site_settings, using defaults');
//     }

//     // 2. جلب المنتجات من جدول products
//     const { data: products, error } = await supabase
//       .from('products')
//       .select('*')
//       .order('created_at', { ascending: false });

//     if (!error && products && products.length > 0) {
//       productsList = products.map(mapSupabaseRowToProduct);
//     }
//   }

//   // Fallback في حال عدم توفر منتجات في الداتابيز
//   if (productsList.length === 0) {
//     productsList = PRODUCTS;
//   }

//   const displayScarves = productsList;

//   // فلاتر الأقسام (New Arrivals & Hot Sales)
//   const filteredNewArrivals = productsList.filter(
//     (p: any) => p.newArrival === true || p.is_new_arrival === true || p.new_arrival === true
//   );
//   const newArrivals = filteredNewArrivals.length > 0 ? filteredNewArrivals : productsList.slice(0, 4);

//   const filteredHotSales = productsList.filter(
//     (p: any) => p.hotSale === true || p.is_hot_sale === true || p.hot_sale === true || (p.inventory > 0 && p.inventory <= 3)
//   );
//   const hotSales = filteredHotSales.length > 0 ? filteredHotSales : productsList.slice(0, 4);

//   return (
//     <>
//       {/* 1. Global Delivery Ticker Bar */}
//       <DeliveryTicker />

//       {/* 2. Sticky Luxury Header */}
//       <Header />

//       <main className="flex-1 bg-white">
//         {/* 3. Hero Editorial Banner (Dynamic from Supabase) */}
//         <section className="relative w-full min-h-[520px] md:min-h-[640px] lg:min-h-[720px] bg-[#FAF8F8] overflow-hidden flex items-center border-b border-[#EAE6DF]">
//           <div className="absolute inset-0 z-0">
//             <Image
//               src={heroSettings.image_url}
//               alt={heroSettings.title}
//               fill
//               priority
//               className="object-cover object-center lg:object-[center_35%]"
//             />
//             <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/20 to-transparent lg:from-black/35" />
//           </div>

//           <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full flex items-end">
//             <div className="max-w-xl text-white space-y-3 drop-shadow-md">
//               <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-semibold tracking-widest uppercase">
//                 {heroSettings.tag}
//               </span>
//               <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light tracking-wide text-white leading-tight">
//                 {heroSettings.title}
//               </h1>
//               <p className="text-lg sm:text-xl font-light text-white/90 tracking-wide">
//                 {heroSettings.subtitle}
//               </p>
//               <p className="text-sm text-white/80 font-light max-w-md">
//                 {heroSettings.description}
//               </p>

//               <div className="pt-4 flex flex-wrap items-center gap-4">
//                 <a
//                   href={heroSettings.button_link}
//                   className="px-8 py-3.5 rounded-sm bg-primary hover:bg-[#88795c] text-[#fefefb] text-xs font-semibold tracking-[0.2em] uppercase transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
//                 >
//                   {heroSettings.button_text}
//                 </a>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* 4. Main Catalog Section: "OUR SCARVES" */}
//         <section id="our-scarves" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="text-center mb-12">
//             <span className="text-xs font-semibold tracking-[0.25em] text-primary uppercase">
//               SIGNATURE COLLECTION
//             </span>
//             <h2 className="font-serif text-3xl md:text-5xl font-light text-[#1A1A1A] tracking-wider mt-1 uppercase">
//               OUR SCARVES
//             </h2>
//             <div className="w-16 h-0.5 bg-primary mx-auto mt-3" />
//             <p className="text-xs md:text-sm text-stone-500 max-w-lg mx-auto mt-3 font-light">
//               Meticulously woven from 100% pure silk, each foulard tells a story of refined femininity and timeless Turkish craftsmanship.
//             </p>
//           </div>

//           <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
//             {displayScarves.map((product, idx) => (
//               <ProductCard
//                 key={product.id}
//                 product={product}
//                 priority={idx < 4}
//               />
//             ))}
//           </div>
//         </section>

//         {/* 5. Section: "NEW ARRIVALS" مع ميزة السحب على الموبايل */}
//         {newArrivals.length > 0 && (
//           <section id="new-arrivals" className="py-14 bg-[#FAF8F8] border-y border-[#EAE6DF] overflow-hidden">
//             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//               <div className="flex items-center justify-between mb-8">
//                 <div>
//                   <h2 className="font-serif text-2xl md:text-4xl font-light text-[#1A1A1A] tracking-wider uppercase">
//                     NEW ARRIVALS
//                   </h2>
//                   <p className="text-xs text-stone-500 font-light mt-0.5">
//                     Newly released seasonal botanical patterns ({newArrivals.length} pieces)
//                   </p>
//                 </div>
//                 <Link
//                   href="/products?filter=new-arrivals"
//                   className="flex items-center gap-1 text-xs font-semibold tracking-wider text-stone-800 hover:text-primary transition-colors uppercase"
//                 >
//                   <span>SEE ALL</span>
//                   <ArrowRight className="w-3.5 h-3.5" />
//                 </Link>
//               </div>

//               {/* على الموبايل: سحب أفقي ناعم (Swipe) | على الكمبيوتر: شبكة 4 أعمدة */}
//               <div className="flex overflow-x-auto pb-4 gap-4 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:pb-0">
//                 {newArrivals.map((product) => (
//                   <div
//                     key={product.id}
//                     className="min-w-[70vw] sm:min-w-[45vw] md:min-w-0 snap-start shrink-0 md:shrink"
//                   >
//                     <ProductCard product={product} />
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </section>
//         )}

//         {/* 6. Section: "HOT SALES" مع ميزة السحب على الموبايل */}
//         {hotSales.length > 0 && (
//           <section id="hot-sales" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
//             <div className="flex items-center justify-between mb-8">
//               <div>
//                 <h2 className="font-serif text-2xl md:text-4xl font-light text-[#1A1A1A] tracking-wider uppercase">
//                   HOT SALES
//                 </h2>
//                 <p className="text-xs text-stone-500 font-light mt-0.5">
//                   Client favorites in high demand • Limited quantities remaining
//                 </p>
//               </div>
//               <Link
//                 href="/products?filter=hot-sales"
//                 className="flex items-center gap-1 text-xs font-semibold tracking-wider text-stone-800 hover:text-primary transition-colors uppercase"
//               >
//                 <span>SEE ALL</span>
//                 <ArrowRight className="w-3.5 h-3.5" />
//               </Link>
//             </div>

//             {/* على الموبايل: سحب أفقي ناعم (Swipe) | على الكمبيوتر: شبكة 4 أعمدة */}
//             <div className="flex overflow-x-auto pb-4 gap-4 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:pb-0">
//               {hotSales.map((product) => (
//                 <div
//                   key={`hot-${product.id}`}
//                   className="min-w-[70vw] sm:min-w-[45vw] md:min-w-0 snap-start shrink-0 md:shrink"
//                 >
//                   <ProductCard product={product} />
//                 </div>
//               ))}
//             </div>
//           </section>
//         )}
//       </main>

//       {/* 7. Global Footer - نمرر له صور الإنستغرام القادمة من Supabase */}
//       <Footer instagramPosts={instagramPosts} />

//       {/* Global Interactive Drawers & Optional Modals */}
//       <CartDrawer />
//       <WishlistDrawer />
//       {STORE_FEATURES?.enableAuth && <AuthModal />}
//     </>
//   );
// }
