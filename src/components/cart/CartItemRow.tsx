'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem } from '@/types/product';
import { useCartStore } from '@/store/cartStore';

interface CartItemRowProps {
  item: CartItem;
}

export default function CartItemRow({ item }: CartItemRowProps) {
  const { updateQuantity, removeItem, closeCart } = useCartStore();

  return (
    <div className="flex gap-4 py-4 border-b border-[#EAE6DF] items-center">
      {/* Thumbnail */}
      <Link
        href={`/products/${item.product.slug}`}
        onClick={closeCart}
        className="relative w-20 h-20 bg-[#FAF8F8] border border-stone-200 rounded-sm overflow-hidden shrink-0 group"
      >
        <Image
          src={item.product.images.flat}
          alt={item.product.name}
          fill
          sizes="80px"
          className="object-contain p-1 group-hover:scale-105 transition-transform"
        />
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/products/${item.product.slug}`}
          onClick={closeCart}
          className="font-medium text-sm text-[#1A1A1A] hover:text-[#7A4B63] transition-colors truncate block"
        >
          {item.product.name}
        </Link>
        <p className="text-xs text-stone-500 mt-0.5">
          {item.selectedVariant.nameEn} • {item.selectedVariant.nameAr}
        </p>
        <p className="text-xs text-stone-400 font-light">
          {item.product.dimensions} • {item.product.composition}
        </p>

        {/* Quantity Stepper and Unit Price */}
        <div className="flex items-center justify-between mt-2.5">
          <div className="inline-flex items-center border border-[#EAE6DF] rounded-xs bg-white text-stone-800">
            <button
              type="button"
              onClick={() => updateQuantity(item.product.id, item.selectedVariant.id, item.quantity - 1)}
              className="w-7 h-7 flex items-center justify-center text-stone-500 hover:text-black hover:bg-stone-50 transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-8 text-center text-xs font-semibold select-none">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(item.product.id, item.selectedVariant.id, item.quantity + 1)}
              className="w-7 h-7 flex items-center justify-center text-stone-500 hover:text-black hover:bg-stone-50 transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <div className="text-right">
            <span className="text-sm font-semibold text-[#1A1A1A]">
              ${(item.product.price * item.quantity).toFixed(2)}
            </span>
            {item.quantity > 1 && (
              <span className="block text-[10px] text-stone-400">
                (${item.product.price.toFixed(2)} each)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Remove Button */}
      <button
        onClick={() => removeItem(item.product.id, item.selectedVariant.id)}
        className="p-1.5 text-stone-400 hover:text-rose-600 rounded transition-colors self-start"
        aria-label="Remove item"
        title="Remove item"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
