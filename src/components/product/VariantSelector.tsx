'use client';

import React from 'react';
import { Variant } from '@/types/product';

interface VariantSelectorProps {
  variants: Variant[];
  selectedVariant: Variant;
  onSelectVariant: (variant: Variant) => void;
}

export default function VariantSelector({
  variants,
  selectedVariant,
  onSelectVariant,
}: VariantSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold tracking-widest text-[#1A1A1A] uppercase">
          COLOR
        </label>
        <span className="text-xs text-stone-500 font-mono">
          {selectedVariant.nameEn} • {selectedVariant.nameAr}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {variants.map((variant) => {
          const isSelected = selectedVariant.id === variant.id;
          const isSoldOut = variant.stock === 0;

          if (isSoldOut) {
            return (
              <button
                key={variant.id}
                type="button"
                disabled
                className="relative py-2.5 px-3 border border-stone-200 bg-stone-50 text-stone-400 opacity-40 cursor-not-allowed text-xs font-medium tracking-wide flex items-center justify-between rounded-xs select-none line-through"
                title={`${variant.nameEn} is sold out`}
              >
                <span className="truncate">{variant.nameEn}</span>
                <span className="truncate ml-1 font-sans">{variant.nameAr}</span>
              </button>
            );
          }

          if (isSelected) {
            return (
              <button
                key={variant.id}
                type="button"
                className="py-2.5 px-3 bg-[#7A4B63] text-white border border-[#7A4B63] text-xs font-semibold tracking-wide flex items-center justify-between rounded-xs shadow-xs transition-colors"
              >
                <span className="truncate">{variant.nameEn}</span>
                <span className="truncate ml-1 font-sans">{variant.nameAr}</span>
              </button>
            );
          }

          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => onSelectVariant(variant)}
              className="py-2.5 px-3 bg-white text-stone-800 border border-[#EAE6DF] hover:border-[#7A4B63] hover:text-[#7A4B63] text-xs font-medium tracking-wide flex items-center justify-between rounded-xs transition-all"
            >
              <span className="truncate">{variant.nameEn}</span>
              <span className="truncate ml-1 text-stone-500 font-sans">{variant.nameAr}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
