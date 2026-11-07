'use client';

import React from 'react';
import Image from 'next/image';
import { ShoppingBag } from 'lucide-react';
import { Product, Variant } from '@/types/product';

interface StickyMobileBarProps {
  product: Product;
  selectedVariant: Variant;
  isVisible: boolean;
  onAddToCart: () => void;
}

export default function StickyMobileBar({
  product,
  selectedVariant,
  isVisible,
  onAddToCart,
}: StickyMobileBarProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE6DF] p-3 md:hidden shadow-2xl animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-11 h-11 rounded bg-stone-50 border border-stone-200 overflow-hidden shrink-0">
            <Image
              src={product.images.flat}
              alt={product.name || 'Product image'}
              fill
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-stone-900 truncate">
              {product.name}
            </h4>
            <p className="text-[11px] text-stone-500 truncate">
              {selectedVariant.nameEn} • ${product.price.toFixed(2)}
            </p>
          </div>
        </div>

        <button
          onClick={onAddToCart}
          className="shrink-0 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm bg-primary hover:bg-[#88795c] text-[#fefefb] text-xs font-semibold tracking-wider uppercase transition-colors shadow-sm"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Add to Bag</span>
        </button>
      </div>
    </div>
  );
}
