'use client';

import React, { useState } from 'react';
import { ChevronDown, Feather, Sparkles, MapPin } from 'lucide-react';
import { Product } from '@/types/product';

interface SpecificationsAccordionProps {
  product: Product;
}

export default function SpecificationsAccordion({ product }: SpecificationsAccordionProps) {
  const [openSection, setOpenSection] = useState<'desc' | 'specs' | 'care' | null>('desc');

  const toggle = (section: 'desc' | 'specs' | 'care') => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <div className="border-t border-[#EAE6DF] divide-y divide-[#EAE6DF] text-xs">
      {/* Description */}
      <div className="py-3.5">
        <button
          onClick={() => toggle('desc')}
          className="w-full flex items-center justify-between font-bold text-stone-900 uppercase tracking-widest hover:text-[#7A4B63] transition-colors"
        >
          <span>DESCRIPTION</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              openSection === 'desc' ? 'rotate-180 text-[#7A4B63]' : 'text-stone-400'
            }`}
          />
        </button>
        {openSection === 'desc' && (
          <div className="pt-3 pb-1 text-stone-600 leading-relaxed font-light space-y-2 animate-in fade-in duration-200">
            {/* <p>{product.description}</p>
            {product.descriptionAr && (
              <p className="text-stone-500 font-sans" dir="rtl">
                {product.descriptionAr}
              </p>
            )} */}
            <div className="pt-2 text-stone-800 font-medium space-y-1">
              <div>{product.dimensions}</div>
              <div>{product.origin}</div>
              <div>{product.composition}</div>
            </div>
          </div>
        )}
      </div>

      {/* Composition & Care */}
      {/* <div className="py-3.5">
        <button
          onClick={() => toggle('care')}
          className="w-full flex items-center justify-between font-bold text-stone-900 uppercase tracking-widest hover:text-[#7A4B63] transition-colors"
        >
          <span>COMPOSITION & CARE</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              openSection === 'care' ? 'rotate-180 text-[#7A4B63]' : 'text-stone-400'
            }`}
          />
        </button>
        {openSection === 'care' && (
          <div className="pt-3 pb-1 text-stone-600 leading-relaxed font-light space-y-1.5 animate-in fade-in duration-200">
            <ul className="list-disc pl-4 space-y-1 text-stone-600">
              {product.careInstructions.map((instruction, idx) => (
                <li key={idx}>{instruction}</li>
              ))}
            </ul>
          </div>
        )}
      </div> */}

      {/* Origin & Dimensions */}
      {/* <div className="py-3.5">
        <button
          onClick={() => toggle('specs')}
          className="w-full flex items-center justify-between font-bold text-stone-900 uppercase tracking-widest hover:text-[#7A4B63] transition-colors"
        >
          <span>SPECIFICATIONS & FIT</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              openSection === 'specs' ? 'rotate-180 text-[#7A4B63]' : 'text-stone-400'
            }`}
          />
        </button>
        {openSection === 'specs' && (
          <div className="pt-3 pb-1 text-stone-600 leading-relaxed font-light space-y-2 animate-in fade-in duration-200">
            <p>
              • Generous square silhouette: <strong className="text-stone-900">145 cm × 145 cm</strong> (approx. 57&quot; × 57&quot;).
            </p>
            <p>
              • Woven and finished in historical silk workshops in Bursa, Turkey.
            </p>
            <p>
              • Detailed hand-rolled hem stitched by experienced artisans.
            </p>
          </div>
        )}
      </div> */}
    </div>
  );
}
