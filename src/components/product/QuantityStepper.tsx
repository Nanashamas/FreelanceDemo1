'use client';

import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  quantity: number;
  max?: number;
  onChange: (newQuantity: number) => void;
}

export default function QuantityStepper({
  quantity,
  max = 10,
  onChange,
}: QuantityStepperProps) {
  const handleDecrement = () => {
    if (quantity > 1) {
      onChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < max) {
      onChange(quantity + 1);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-xs font-bold tracking-widest text-[#1A1A1A] uppercase">
        QUANTITY
      </label>
      <div className="inline-flex items-center border border-[#EAE6DF] rounded-xs bg-white text-stone-800">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={quantity <= 1}
          className="w-10 h-10 flex items-center justify-center text-stone-500 hover:text-black hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Decrease quantity"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <span className="w-12 text-center text-sm font-semibold select-none">
          {quantity}
        </span>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={quantity >= max}
          className="w-10 h-10 flex items-center justify-center text-stone-500 hover:text-black hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Increase quantity"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
