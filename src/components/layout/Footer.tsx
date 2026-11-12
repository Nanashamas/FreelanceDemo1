'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { FAQS } from '@/data/products';
import { ChevronDown } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { STORE_FEATURES } from '@/config/features';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';

function InstagramIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

export interface InstagramItem {
  id?: number | string;
  img?: string;
  src?: string;
  link?: string;
  alt?: string;
}

export interface InstagramData {
  handle?: string;
  url?: string;
  posts?: InstagramItem[];
}

interface FooterProps {
  instagramData?: InstagramData;
  instagramPosts?: InstagramItem[];
}

export default function Footer({ instagramData: propData }: FooterProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const storeSlug = process.env.NEXT_PUBLIC_STORE_SLUG || 'shoes-demo';

  // إعدادات افتراضية لرحيق سيلك
  const [data, setData] = useState<InstagramData>({
    handle: propData?.handle || '@rahiksilk',
    url: propData?.url || 'https://instagram.com/rahiksilk',
    posts: propData?.posts || [],
  });

  // جلب إعدادات الإنستغرام الخاصة بالمتجر تلقائياً من Supabase في كل صفحات الموقع
  useEffect(() => {
    async function loadInstagramSettings() {
      if (!isSupabaseConfigured) return;
      try {
        const { data: row, error } = await supabase
          .from('site_settings')
          .select('value')
          .eq('key', 'instagram_posts')
          .eq('store_slug', storeSlug)
          .maybeSingle();

        if (!error && row?.value) {
          let val = row.value;
          if (typeof val === 'string') {
            try {
              val = JSON.parse(val);
            } catch (e) {
              console.error('Failed to parse json', e);
            }
          }

          if (Array.isArray(val)) {
            setData((prev) => ({ ...prev, posts: val }));
          } else if (typeof val === 'object' && val !== null) {
            setData({
              handle: val.handle || '@rahiksilk',
              url: val.url || 'https://instagram.com/rahiksilk',
              posts: Array.isArray(val.posts) ? val.posts : [],
            });
          }
        }
      } catch (err) {
        console.error('Error loading instagram settings:', err);
      }
    }

    loadInstagramSettings();
  }, [storeSlug]);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const clientHandle = data.handle || '@rahiksilk';
  const clientUrl = data.url || 'https://instagram.com/rahiksilk';

  const defaultInstagramImages: InstagramItem[] = [
    { id: 1, img: '/images/social/insta-1.webp', link: clientUrl, alt: 'scarf 1' },
    { id: 2, img: '/images/social/insta-2.webp', link: clientUrl, alt: 'scarf 2' },
    { id: 3, img: '/images/social/insta-3.webp', link: clientUrl, alt: 'scarf 3' },
  ];

  const activePosts = data.posts && data.posts.length > 0 ? data.posts : defaultInstagramImages;

  return (
    <footer className="w-full bg-white border-t border-[#EAE6DF] mt-auto">
      {/* سكشن الإنستغرام الديناميكي */}
      <section className="py-16 bg-[#FFFFFF] border-b border-[#FFFFFF]">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white shadow-md mb-3 transform hover:scale-105 transition-transform">
            <InstagramIcon className="w-7 h-7" />
          </div>

          <h2 className="font-serif text-3xl md:text-4xl text-[#1A1A1A] tracking-wider mt-1 mb-2 font-light">
            FOLLOW US
          </h2>

          <a
            href={clientUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs md:text-sm text-stone-500 hover:text-primary tracking-widest font-mono mb-8 transition-colors"
          >
            {clientHandle}
          </a>

          {/* شبكة الصور */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-5 max-w-4xl mx-auto mb-8">
            {activePosts.map((item, idx) => {
              const imageSrc = item.img || item.src || '/images/hero/hero-banner.webp';
              const targetLink = item.link || clientUrl;

              return (
                <a
                  key={item.id || idx}
                  href={targetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative aspect-square rounded-2xl overflow-hidden bg-stone-200 border border-stone-200 shadow-sm block"
                >
                  <Image
                    src={imageSrc}
                    alt={item.alt || `Instagram post ${idx + 1}`}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <InstagramIcon className="w-8 h-8 text-white drop-shadow" />
                  </div>
                </a>
              );
            })}
          </div>

          <a
            href={clientUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-[#1A1A1A] hover:bg-primary text-[#fefefb] text-xs font-medium tracking-widest uppercase transition-all shadow-md hover:shadow-lg"
          >
            <InstagramIcon className="w-4 h-4" />
            <span>VISIT US ON INSTAGRAM</span>
            <span>&rarr;</span>
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 max-w-4xl mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl md:text-4xl text-[#1A1A1A] font-light mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-[#EAE6DF] border-y border-[#EAE6DF]">
          {FAQS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div key={index} className="py-4">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between text-left py-2 font-sans font-medium text-stone-900 hover:text-primary transition-colors focus:outline-none"
                >
                  <span className="text-sm md:text-base pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-stone-400 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'transform rotate-180 text-primary' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="pt-2 pb-4 text-xs md:text-sm text-stone-600 leading-relaxed animate-in fade-in duration-200">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Social Media Badges */}
      <section id="about" className="py-12 bg-primary border-t border-[#88795c]">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-white uppercase mb-2">
            FOLLOW US
          </p>
          <h3 className="font-serif text-3xl md:text-4xl text-white font-light tracking-wide mb-8">
            Rahik Silk
          </h3>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
            <a
              href={clientUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white border border-transparent shadow-md hover:bg-secondary text-stone-900 text-xs font-semibold tracking-wider transition-all hover:scale-105"
            >
              <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center text-white">
                <InstagramIcon className="w-3 h-3 text-white" />
              </div>
              <span>INSTAGRAM</span>
            </a>

            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white border border-transparent shadow-md hover:bg-secondary text-stone-900 text-xs font-semibold tracking-wider transition-all hover:scale-105"
            >
              <div className="w-5 h-5 rounded-full bg-[#1877F2] flex items-center justify-center text-white">
                <FacebookIcon className="w-3 h-3 text-white" />
              </div>
              <span>FACEBOOK</span>
            </a>

            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white border border-transparent shadow-md hover:bg-secondary text-stone-900 text-xs font-semibold tracking-wider transition-all hover:scale-105"
            >
              <div className="w-5 h-5 rounded-full bg-black flex items-center justify-center text-white">
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.85.12V9.4a6.33 6.33 0 0 0-.85-.06A6.34 6.34 0 0 0 3 15.68a6.34 6.34 0 0 0 10.82 4.48c.03-.03.06-.06.09-.1V9.92a8.28 8.28 0 0 0 5.68 2.22V8.69a4.84 4.84 0 0 1 0-2z"/>
                </svg>
              </div>
              <span>TIKTOK</span>
            </a>
          </div>

          <div className="max-w-xl mx-auto text-xs text-white/70 border-t border-white/15 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <p>&copy; 2026 Rahik Silk. All rights reserved.</p>
            <p className="italic">Stories Woven in. Bursa & Beirut.</p>
          </div>
        </div>
      </section>
    </footer>
  );
}

// 'use client';

// import React, { useState, useEffect } from 'react';
// import Image from 'next/image';
// import { FAQS } from '@/data/products';
// import { ChevronDown, MessageCircle } from 'lucide-react';
// import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
// import { STORE_FEATURES } from '@/config/features';
// import WhatsAppIcon from '@/components/icons/WhatsAppIcon';

// function InstagramIcon({ className = "w-5 h-5" }: { className?: string }) {
//   return (
//     <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
//       <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
//       <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
//     </svg>
//   );
// }

// function FacebookIcon({ className = "w-5 h-5" }: { className?: string }) {
//   return (
//     <svg className={className} viewBox="0 0 24 24" fill="currentColor">
//       <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
//     </svg>
//   );
// }

// export interface InstagramItem {
//   id?: number | string;
//   img?: string;
//   src?: string;
//   link?: string;
//   alt?: string;
// }

// export interface InstagramData {
//   handle?: string;
//   url?: string;
//   posts?: InstagramItem[];
// }

// interface FooterProps {
//   instagramData?: InstagramData;
//   instagramPosts?: InstagramItem[];
// }

// export default function Footer({ instagramData: propData }: FooterProps) {
//   const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

//   // إعدادات افتراضية
//   const [data, setData] = useState<InstagramData>({
//     handle: propData?.handle || '@rosalie.foulard.lb',
//     url: propData?.url || 'https://instagram.com/rosalie.foulard.lb',
//     posts: propData?.posts || [],
//   });

//   // جلب إعدادات الإنستغرام تلقائياً من Supabase ليعمل في كل صفحات الموقع
//   useEffect(() => {
//     async function loadInstagramSettings() {
//       if (!isSupabaseConfigured) return;
//       try {
//         const { data: row, error } = await supabase
//           .from('site_settings')
//           .select('value')
//           .eq('key', 'instagram_posts')
//           .single();

//         if (!error && row?.value) {
//           let val = row.value;
//           if (typeof val === 'string') {
//             try {
//               val = JSON.parse(val);
//             } catch (e) {
//               console.error('Failed to parse json', e);
//             }
//           }

//           if (Array.isArray(val)) {
//             setData((prev) => ({ ...prev, posts: val }));
//           } else if (typeof val === 'object' && val !== null) {
//             setData({
//               handle: val.handle || '@rosalie.foulard.lb',
//               url: val.url || 'https://instagram.com/rosalie.foulard.lb',
//               posts: Array.isArray(val.posts) ? val.posts : [],
//             });
//           }
//         }
//       } catch (err) {
//         console.error('Error loading instagram settings:', err);
//       }
//     }

//     loadInstagramSettings();
//   }, []);

//   const toggleFaq = (index: number) => {
//     setOpenFaqIndex(openFaqIndex === index ? null : index);
//   };

//   const clientHandle = data.handle || '@rosalie.foulard.lb';
//   const clientUrl = data.url || 'https://instagram.com';

//   const defaultInstagramImages: InstagramItem[] = [
//     { id: 1, img: '/images/social/insta-1.webp', link: clientUrl, alt: 'scarf 1' },
//     { id: 2, img: '/images/social/insta-2.webp', link: clientUrl, alt: 'scarf 2' },
//     { id: 3, img: '/images/social/insta-3.webp', link: clientUrl, alt: 'scarf 3' },
//   ];

//   const activePosts = data.posts && data.posts.length > 0 ? data.posts : defaultInstagramImages;

//   return (
//     <footer className="w-full bg-white border-t border-[#EAE6DF] mt-auto">
//       {/* سكشن الإنستغرام الديناميكي */}
//       <section className="py-16 bg-[#FFFFFF] border-b border-[#FFFFFF]">
//         <div className="max-w-7xl mx-auto px-4 text-center">
//           <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white shadow-md mb-3 transform hover:scale-105 transition-transform">
//             <InstagramIcon className="w-7 h-7" />
//           </div>

          
//           <h2 className="font-serif text-3xl md:text-4xl text-[#1A1A1A] tracking-wider mt-1 mb-2 font-light">
//             FOLLOW US
//           </h2>

//           <a
//             href={clientUrl}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="inline-block text-xs md:text-sm text-stone-500 hover:text-primary tracking-widest font-mono mb-8 transition-colors"
//           >
//             {clientHandle}
//           </a>

//           {/* شبكة الصور */}
//           <div className="grid grid-cols-2 md:grid-cols-3 gap-5 max-w-4xl mx-auto mb-8">
//             {activePosts.map((item, idx) => {
//               const imageSrc = item.img || item.src || '/images/hero/hero-banner.webp';
//               const targetLink = item.link || clientUrl;

//               return (
//                 <a
//                   key={item.id || idx}
//                   href={targetLink}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="group relative aspect-square rounded-2xl overflow-hidden bg-stone-200 border border-stone-200 shadow-sm block"
//                 >
//                   <Image
//                     src={imageSrc}
//                     alt={item.alt || `Instagram post ${idx + 1}`}
//                     fill
//                     sizes="(max-width: 768px) 50vw, 33vw"
//                     className="object-cover group-hover:scale-105 transition-transform duration-500"
//                   />
//                   <div className="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
//                     <InstagramIcon className="w-8 h-8 text-white drop-shadow" />
//                   </div>
//                 </a>
//               );
//             })}
//           </div>

//           <a
//             href={clientUrl}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-[#1A1A1A] hover:bg-primary text-[#fefefb] text-xs font-medium tracking-widest uppercase transition-all shadow-md hover:shadow-lg"
//           >
//             <InstagramIcon className="w-4 h-4" />
//             <span>VISIT US ON INSTAGRAM</span>
//             <span>&rarr;</span>
//           </a>
//         </div>
//       </section>

//       {/* FAQ */}
//       <section id="faq" className="py-16 max-w-4xl mx-auto px-4">
//         <div className="text-center mb-10">
//           {/* <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
//             HAVE QUESTIONS?
//           </p> */}
//           <h2 className="font-serif text-3xl md:text-4xl text-[#1A1A1A] font-light mt-1">
//             Frequently Asked Questions
//           </h2>
//           {/* <p className="text-xs md:text-sm text-stone-500 mt-2">
//             Everything you need to know about our Turkish scarves, care routines, and express shipping.
//           </p> */}
//         </div>

//         <div className="divide-y divide-[#EAE6DF] border-y border-[#EAE6DF]">
//           {FAQS.map((faq, index) => {
//             const isOpen = openFaqIndex === index;
//             return (
//               <div key={index} className="py-4">
//                 <button
//                   onClick={() => toggleFaq(index)}
//                   className="w-full flex items-center justify-between text-left py-2 font-sans font-medium text-stone-900 hover:text-primary transition-colors focus:outline-none"
//                 >
//                   <span className="text-sm md:text-base pr-4">{faq.question}</span>
//                   <ChevronDown
//                     className={`w-5 h-5 text-stone-400 shrink-0 transition-transform duration-300 ${
//                       isOpen ? 'transform rotate-180 text-primary' : ''
//                     }`}
//                   />
//                 </button>
//                 {isOpen && (
//                   <div className="pt-2 pb-4 text-xs md:text-sm text-stone-600 leading-relaxed animate-in fade-in duration-200">
//                     {faq.answer}
//                   </div>
//                 )}
//               </div>
//             );
//           })}
//         </div>
//       </section>

//       {/* Social Media Badges */}
//       <section id="about" className="py-12 bg-primary border-t border-[#88795c]">
//         <div className="max-w-7xl mx-auto px-4 text-center">
//           <p className="text-xs font-semibold tracking-[0.2em] text-white uppercase mb-2">
//             FOLLOW US
//           </p>
//           <h3 className="font-serif text-3xl md:text-4xl text-white font-light tracking-wide mb-8">
//             Rahik Silk
//           </h3>

//           <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
//             <a
//               href={clientUrl}
//               target="_blank"
//               rel="noopener noreferrer"
//               className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white border border-transparent shadow-md hover:bg-secondary text-stone-900 text-xs font-semibold tracking-wider transition-all hover:scale-105"
//             >
//               <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center text-white">
//                 <InstagramIcon className="w-3 h-3 text-white" />
//               </div>
//               <span>INSTAGRAM</span>
//             </a>

//             <a
//               href="https://facebook.com"
//               target="_blank"
//               rel="noopener noreferrer"
//               className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white border border-transparent shadow-md hover:bg-secondary text-stone-900 text-xs font-semibold tracking-wider transition-all hover:scale-105"
//             >
//               <div className="w-5 h-5 rounded-full bg-[#1877F2] flex items-center justify-center text-white">
//                 <FacebookIcon className="w-3 h-3 text-white" />
//               </div>
//               <span>FACEBOOK</span>
//             </a>

//             <a
//               href="https://tiktok.com"
//               target="_blank"
//               rel="noopener noreferrer"
//               className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white border border-transparent shadow-md hover:bg-secondary text-stone-900 text-xs font-semibold tracking-wider transition-all hover:scale-105"
//             >
//               <div className="w-5 h-5 rounded-full bg-black flex items-center justify-center text-white">
//                 <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
//                   <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.85.12V9.4a6.33 6.33 0 0 0-.85-.06A6.34 6.34 0 0 0 3 15.68a6.34 6.34 0 0 0 10.82 4.48c.03-.03.06-.06.09-.1V9.92a8.28 8.28 0 0 0 5.68 2.22V8.69a4.84 4.84 0 0 1 0-2z"/>
//                 </svg>
//               </div>
//               <span>TIKTOK</span>
//             </a>
//           </div>

//           <div className="max-w-xl mx-auto text-xs text-white/70 border-t border-white/15 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
//             <p>&copy; 2026 Rahik Silk. All rights reserved.</p>
//             <p className="italic">Stories Woven in. Bursa & Beirut.</p>
//           </div>
//         </div>
//       </section>

//       {/* WhatsApp Button */}
//       {/* {STORE_FEATURES.enableWhatsAppButton && (
//       <a
//         href="https://wa.me/96171054537?text=Hello%20Rahik%20Silk%2C%20I%20would%20like%20to%20inquire%20about%20ordering%20a%20scarf."
//         target="_blank"
//         rel="noopener noreferrer"
//         className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-2xl hover:bg-[#20ba5a] hover:scale-110 active:scale-95 transition-all duration-300 group"
//         aria-label="Chat on WhatsApp"
//         title="Chat with Rahik Silk Boutique Concierge"
//       >
//         <WhatsAppIcon className="w-7 h-7 fill-current" />
//         <span className="absolute right-full mr-3 px-3 py-1.5 bg-[#1A1A1A] text-[#fefefb] text-xs rounded-md shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
//           Order via WhatsApp Concierge
//         </span>
//       </a> */}
//       {/* )} */}
//     </footer>
//   );
// }
