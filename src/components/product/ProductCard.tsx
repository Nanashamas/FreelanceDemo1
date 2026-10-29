'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Heart, Check, AlertCircle } from 'lucide-react';
import { Product } from '@/types/product';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { addItem, items, openCart } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const isFavorited = isMounted ? isInWishlist(product.id) : false;

  // استخراج المخزون الإجمالي للمنتج
  const totalStock =
    product.variants?.reduce((acc, v) => acc + (v.stock || 0), 0) ??
    (product as any).stock_quantity ??
    product.inventory ??
    0;

  const isOutOfStock = totalStock <= 0;

  // التحقق من الكمية الموجودة حالياً داخل السلة لهذا المنتج
  const itemInCart = isMounted
    ? items.find((i) => i.product.id === product.id)
    : null;
  const currentQtyInCart = itemInCart ? itemInCart.quantity : 0;
  const isMaxInCart = currentQtyInCart >= totalStock && totalStock > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    if (isMaxInCart) {
      setToastMessage('Max In Bag');
      setTimeout(() => setToastMessage(null), 1800);
      openCart();
      return;
    }

    // اختيار الفاريانت المتوفر
    const defaultVariant =
      product.variants?.find((v) => v.stock > 0) ||
      product.variants?.[0] || {
        id: 'default',
        nameEn: 'Standard',
        nameAr: 'قياسي',
        colorCode: '#7A4B63',
        stock: totalStock,
      };

    addItem(product, defaultVariant, 1);

    setToastMessage('Added to Bag');
    setTimeout(() => setToastMessage(null), 1800);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div
      className="group flex flex-col h-full bg-white text-center transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Aspect Ratio Image Container */}
      <Link
        href={`/products/${product.slug}`}
        className="relative w-full aspect-square bg-[#FAF8F8] overflow-hidden rounded-sm cursor-pointer block select-none border border-stone-100/60"
      >
        {/* Default Flat-lay Image */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ease-in-out ${
            isHovered && product.images?.model ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <Image
            src={product.images?.flat || (product as any).image_flat || '/images/products/placeholder.jpg'}
            alt={`${product.name} pure silk scarf flat-lay`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={priority}
            className={`object-contain p-2 group-hover:scale-105 transition-transform duration-500 ease-out ${
              isOutOfStock ? 'grayscale opacity-60' : ''
            }`}
          />
        </div>

        {/* Desktop Hover Lifestyle / Model Drape Crossfade */}
        {product.images?.model && !isOutOfStock && (
          <div
            className={`absolute inset-0 transition-opacity duration-300 ease-in-out ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Image
              src={product.images.model || (product as any).image_model}
              alt={`${product.name} pure silk scarf model drape`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          </div>
        )}

        {/* Stock / Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {isOutOfStock ? (
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-stone-800 text-white rounded-full tracking-wider uppercase shadow-xs">
              Sold Out
            </span>
          ) : totalStock <= 3 ? (
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-500 text-white rounded-full tracking-wider uppercase shadow-xs">
              Few Left ({totalStock})
            </span>
          ) : null}

          {product.newArrival && !isOutOfStock && (
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#7A4B63] text-white rounded-full tracking-wider uppercase shadow-xs">
              New
            </span>
          )}
          {product.hotSale && !isOutOfStock && (
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#1A1A1A] text-white rounded-full tracking-wider uppercase shadow-xs">
              Hot Sale
            </span>
          )}
        </div>

        {/* Dynamic Toast Feedback inside card */}
        {toastMessage && (
          <div className="absolute inset-x-3 bottom-14 z-20 bg-[#7A4B63] text-white py-1.5 px-3 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 shadow-lg animate-in fade-in zoom-in-95">
            {toastMessage === 'Added to Bag' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5" />
            )}
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Floating Action Overlay */}
        <div
          className={`absolute bottom-3 inset-x-0 flex items-center justify-center gap-2.5 z-10 transition-all duration-300 ${
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-90 md:opacity-0 md:translate-y-2'
          }`}
        >
          {/* Quick Add Bag Button (Disabled if Out of Stock or Max In Cart) */}
          <button
            onClick={handleQuickAdd}
            disabled={isOutOfStock || isMaxInCart}
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all backdrop-blur-xs ${
              isOutOfStock || isMaxInCart
                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                : 'bg-[#7A4B63]/90 hover:bg-[#5D3346] text-white hover:scale-110 active:scale-95'
            }`}
            aria-label={isOutOfStock ? 'Sold out' : isMaxInCart ? 'Max quantity reached' : 'Quick add to bag'}
            title={isOutOfStock ? 'Sold out' : isMaxInCart ? 'Max in bag' : 'Quick add to bag'}
          >
            <ShoppingBag className="w-4 h-4" />
          </button>

          {/* Wishlist Button */}
          <button
            onClick={handleToggleWishlist}
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all backdrop-blur-xs ${
              isFavorited
                ? 'bg-[#7A4B63] text-white'
                : 'bg-[#7A4B63]/90 hover:bg-[#5D3346] text-white'
            }`}
            aria-label="Save to wishlist"
            title={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        </div>
      </Link>

      {/* Meta Details */}
      <div className="pt-3.5 pb-2 flex flex-col items-center">
        <Link href={`/products/${product.slug}`} className="group-hover:text-[#7A4B63] transition-colors">
          <h3 className="font-sans font-bold text-sm md:text-base text-[#1A1A1A] tracking-tight">
            {product.name}
          </h3>
        </Link>

        {/* Sub-specifications */}
        <p className="text-[11px] md:text-xs text-stone-500 mt-1 space-x-1 font-light">
          <span>{product.dimensions || '145 × 145 cm'}</span>
        </p>
        <p className="text-[11px] md:text-xs text-stone-500 font-light">
          <span>{product.origin || 'Made in Turkey'}</span>
        </p>
        <p className="text-[11px] md:text-xs text-stone-500 font-light">
          <span>{product.composition || '100% Pure Silk'}</span>
        </p>

        {/* Price */}
        <p className="text-sm md:text-base font-semibold text-[#1A1A1A] mt-1.5">
          ${Number(product.price).toFixed(2)}
        </p>
      </div>
    </div>
  );
}