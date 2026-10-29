'use client';

import React from 'react';
import { Truck, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';

export default function TrustBar() {
  return (
    <div className="w-full my-12 pt-8 border-t border-[#EAE6DF]">
      <h3 className="font-serif text-center text-xl md:text-2xl text-[#1A1A1A] font-light tracking-[0.15em] uppercase mb-8">
        OUR MISSION IS TO KEEP YOU HAPPY
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
        {/* Delivery Process Card (matching screenshot 103654) */}
        <div className="bg-[#FAF8F8] border border-[#EAE6DF] p-6 rounded-xs flex items-start gap-4">
          <div className="p-3 bg-white rounded-xs border border-stone-200 text-[#7A4B63] shrink-0">
            <Truck className="w-6 h-6 stroke-[1.5]" />
          </div>
          <div>
            <h4 className="text-xs font-bold tracking-widest text-[#1A1A1A] uppercase mb-1.5">
              DELIVERY PROCESS
            </h4>
            <p className="text-xs text-stone-600 leading-relaxed font-light">
              You will be contacted by delivery agency as soon as your order is dispatched. Fast doorstep arrival with live order tracking.
            </p>
          </div>
        </div>

        {/* Returns / Exchanges Card (matching screenshot 103654 with luxury assurance) */}
        <div className="bg-[#FAF8F8] border border-[#EAE6DF] p-6 rounded-xs flex items-start gap-4">
          <div className="p-3 bg-white rounded-xs border border-stone-200 text-[#7A4B63] shrink-0">
            <RotateCcw className="w-6 h-6 stroke-[1.5]" />
          </div>
          <div>
            <h4 className="text-xs font-bold tracking-widest text-[#1A1A1A] uppercase mb-1.5">
              RETURNS | EXCHANGES
            </h4>
            <p className="text-xs text-stone-600 leading-relaxed font-light">
              To uphold pristine luxury hygiene standards for intimate pure silk wear, returns and exchanges are not allowed. Thank you for your understanding.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
