'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore } from '@/store/cartStore';

export default function WishlistDrawer() {
  const { items, isOpen, closeWishlist, toggleWishlist } = useWishlistStore();
  const { addItem, openCart } = useCartStore();

  if (!isOpen) return null;

  const handleMoveToCart = (product: (typeof items)[0]) => {
    const defaultVariant = product.variants.find((v) => v.stock > 0) || product.variants[0];
    addItem(product, defaultVariant, 1);
    toggleWishlist(product);
    closeWishlist();
    openCart();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={closeWishlist}
      />

      {/* Slide-in Sheet */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#EAE6DF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#7A4B63] fill-current" />
            <h2 className="font-serif text-xl text-[#1A1A1A] font-medium tracking-wide">
              Saved Scarves
            </h2>
            <span className="text-xs text-stone-400 font-mono">({items.length})</span>
          </div>

          <button
            onClick={closeWishlist}
            className="p-1.5 text-stone-400 hover:text-black rounded-full hover:bg-stone-100 transition-colors"
            aria-label="Close wishlist"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-6 divide-y divide-[#EAE6DF]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#FAF5F7] text-[#7A4B63] flex items-center justify-center">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl text-stone-900 font-light">
                Your Wishlist is Empty
              </h3>
              <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
                Save your favorite silk foulards by tapping the heart icon on any product card.
              </p>
              <button
                onClick={closeWishlist}
                className="px-6 py-2.5 rounded bg-[#7A4B63] hover:bg-[#5D3346] text-white text-xs font-semibold tracking-wider uppercase transition-colors"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            items.map((product) => (
              <div key={product.id} className="flex gap-4 py-4 items-center">
                {/* Thumbnail */}
                <Link
                  href={`/products/${product.slug}`}
                  onClick={closeWishlist}
                  className="relative w-20 h-20 bg-[#FAF8F8] border border-stone-200 rounded-sm overflow-hidden shrink-0 group"
                >
                  <Image
                    src={product.images.flat}
                    alt={product.name}
                    fill
                    sizes="80px"
                    className="object-contain p-1 group-hover:scale-105 transition-transform"
                  />
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={closeWishlist}
                    className="font-medium text-sm text-[#1A1A1A] hover:text-[#7A4B63] transition-colors truncate block"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-stone-400 font-light mt-0.5">
                    {product.dimensions} • {product.composition}
                  </p>
                  <p className="text-sm font-semibold text-[#1A1A1A] mt-1">
                    ${product.price.toFixed(2)}
                  </p>

                  <button
                    onClick={() => handleMoveToCart(product)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A4B63] hover:text-[#5D3346] transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Move to Bag</span>
                  </button>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => toggleWishlist(product)}
                  className="p-1.5 text-stone-400 hover:text-rose-600 rounded transition-colors self-start"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 bg-[#FAF8F8] border-t border-[#EAE6DF]">
            <button
              onClick={closeWishlist}
              className="w-full py-3 rounded bg-white border border-[#EAE6DF] hover:border-[#7A4B63] text-stone-800 text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              Continue Browsing
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
