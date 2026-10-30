'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Product, Variant } from '@/types/product';
import ProductGallery from '@/components/product/ProductGallery';
import VariantSelector from '@/components/product/VariantSelector';
import QuantityStepper from '@/components/product/QuantityStepper';
import StickyMobileBar from '@/components/product/StickyMobileBar';
import SpecificationsAccordion from '@/components/product/SpecificationsAccordion';
import TrustBar from '@/components/product/TrustBar';
import RelatedProducts from '@/components/product/RelatedProducts';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { ShoppingBag, Heart, MessageCircle, Share2, Check, ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { STORE_FEATURES } from '@/config/features';

interface PDPClientProps {
  product: Product;
  relatedProducts: Product[];
}

export default function PDPClient({ product, relatedProducts }: PDPClientProps) {
  // Find first available variant as default
  const defaultVariant = product.variants.find((v) => v.stock > 0) || product.variants[0];
  const [selectedVariant, setSelectedVariant] = useState<Variant>(defaultVariant);
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const mainCtaRef = useRef<HTMLDivElement>(null);

  const { addItem, openCart } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const isFavorited = isMounted ? isInWishlist(product.id) : false;

  // Dynamic stock indicator determination
  const isFewLeft = product.inventory <= 3 && product.inventory > 0;
  const isOutOfStock = product.inventory === 0 || selectedVariant.stock === 0;

  // IntersectionObserver to reveal mobile sticky purchase bar when main CTA scrolls out
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar when main CTA is NOT intersecting and is scrolled past
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.1 }
    );

    if (mainCtaRef.current) {
      observer.observe(mainCtaRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleAddToCart = () => {
    addItem(product, selectedVariant, quantity);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 2000);
  };

  // 1-Click WhatsApp Quick Order Button
  const handleWhatsAppOrder = () => {
    const text = `Hello Rosalie Foulard! I would like to order:%0A%0A*Product:* ${product.name}%0A*Color:* ${selectedVariant.nameEn} (${selectedVariant.nameAr})%0A*Quantity:* ${quantity}%0A*Unit Price:* $${product.price.toFixed(
      2
    )}%0A*Total:* $${(product.price * quantity).toFixed(
      2
    )}%0A%0APlease let me know the availability and payment details. Thank you!`;

    window.open(`https://wa.me/96170000000?text=${text}`, '_blank');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="bg-white">
      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center gap-2 text-xs text-stone-500 font-light">
          <Link href="/" className="hover:text-[#7A4B63] transition-colors flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span>/</span>
          <Link href="/#our-scarves" className="hover:text-[#7A4B63] transition-colors">
            Our Scarves
          </Link>
          <span>/</span>
          <span className="text-stone-900 font-medium truncate">{product.name}</span>
        </nav>
      </div>

      {/* Main Luxury PDP Grid Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
          
          {/* Left Column: Image Gallery (takes 7 columns on desktop) */}
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} productName={product.name} />
          </div>

          {/* Right Column: Sticky Purchase Information Stack (takes 5 columns) */}
          <div className="lg:col-span-5 lg:sticky lg:top-32 h-fit space-y-6">
            
            {/* Header: Title and Prominent Price */}
            <div>
              <div className="flex items-start justify-between gap-4">
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-[#1A1A1A] tracking-tight">
                  {product.name}
                </h1>
                <div className="text-right shrink-0">
                  <span className="font-sans text-2xl sm:text-3xl font-semibold text-[#1A1A1A]">
                    ${product.price.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Dynamic Stock Indicator (Green dot: IN STOCK / Amber dot: ONLY A FEW LEFT) */}
              <div className="mt-3 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase">
                {isFewLeft ? (
                  <span className="inline-flex items-center gap-1.5 text-amber-600">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    ● ONLY A FEW LEFT
                  </span>
                ) : !isOutOfStock ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    ● IN STOCK
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-rose-600">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    ● SOLD OUT
                  </span>
                )}
                {/* <span className="text-stone-300">|</span> */}
                {/* <span className="text-stone-500 font-light font-mono text-[11px]">
                  {product.dimensions} • {product.origin}
                </span> */}
              </div>
            </div>

            {/* Bilingual Color / Variant Selector */}
            <div className="pt-2">
              {/* <VariantSelector
                variants={product.variants}
                selectedVariant={selectedVariant}
                onSelectVariant={setSelectedVariant}
              /> */}
            </div>

            {/* Stepper Quantity Selector */}
            <div>
              <QuantityStepper
                quantity={quantity}
                max={Math.max(1, selectedVariant.stock || 5)}
                onChange={setQuantity}
              />
            </div>

            {/* CTAs Stack */}
            <div ref={mainCtaRef} className="space-y-3 pt-2">
              {/* Primary: Full-width plum button ADD TO BAG */}
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="w-full py-4 rounded-xs bg-[#7A4B63] hover:bg-[#5D3346] active:bg-[#462534] text-white text-xs md:text-sm font-semibold tracking-[0.2em] uppercase transition-all shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
              >
                {addedAnimation ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>ADDED TO BAG!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 transition-transform group-hover:scale-110" />
                    <span>ADD TO BAG</span>
                  </>
                )}
              </button>

              {/* Secondary: Clean outlined button ADD TO WISHLIST */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`py-3 rounded-xs border text-xs font-semibold tracking-wider flex items-center justify-center gap-2 transition-all ${
                    isFavorited
                      ? 'border-[#7A4B63] bg-[#FAF5F7] text-[#7A4B63]'
                      : 'border-[#EAE6DF] hover:border-[#7A4B63] text-stone-800'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current text-[#7A4B63]' : ''}`} />
                  <span>{isFavorited ? 'IN WISHLIST' : ' ADD TO WISHLIST'}</span>
                </button>

                <button
                  onClick={handleShare}
                  className="py-3 rounded-xs border border-[#EAE6DF] hover:border-stone-400 text-stone-700 text-xs font-medium tracking-wider flex items-center justify-center gap-2 transition-all"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{copiedLink ? 'LINK COPIED' : 'SHARE'}</span>
                </button>
              </div>

              {/* 1-Click WhatsApp Quick Order Button */}
              {STORE_FEATURES.enableWhatsAppOrderButton && (
              <button
                onClick={handleWhatsAppOrder}
                className="w-full py-3.5 rounded-xs bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span> ORDER VIA WHATSAPP</span>
              </button>
              )}
            </div>
            

            {/* Quick Delivery Highlights
            <div className="bg-[#FAF8F8] p-3.5 rounded-xs border border-[#EAE6DF] text-xs text-stone-600 space-y-1">
              <div className="flex items-center justify-between font-semibold text-stone-900">
                <span>Lebanon Doorstep Delivery: $5</span>
                <span className="text-[11px] text-[#7A4B63] font-mono">24–48h Dispatch</span>
              </div>
              <p className="text-[11px] text-stone-500 font-light">
                USA ($30) & Iraq ($15) express tracked shipping available.
              </p>
            </div> */}

            {/* Specifications Accordion (Dimensions, Composition & Care, Origin) */}
            <div className="pt-2">
              <SpecificationsAccordion product={product} />
            </div>
          </div>
        </div>

        {/* Lower PDP Sections: Trust & Policy Bar ("OUR MISSION IS TO KEEP YOU HAPPY") */}
        <TrustBar />

        {/* "You May Also Like" Carousel (matching screenshot 103654) */}
        <RelatedProducts
          products={relatedProducts}
          title="You may also like"
        />
      </main>

      {/* Mobile Sticky Purchase Bar (IntersectionObserver driven) */}
      <StickyMobileBar
        product={product}
        selectedVariant={selectedVariant}
        isVisible={showStickyBar}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
