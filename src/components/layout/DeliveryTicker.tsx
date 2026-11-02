'use client';

import React from 'react';
import { SHIPPING_ZONES } from '@/data/products';
import { Sparkles, Truck, Globe, ShieldCheck } from 'lucide-react';
import { STORE_FEATURES } from '@/config/features';
export default function DeliveryTicker() {
  const tickerItems = [
    { text: 'Lebanon Delivery — $5 (24–48h)', icon: Truck, code: 'LB' },
    { text: 'USA Shipping — $30 Express DHL', icon: Globe, code: 'US' },
    { text: 'Iraq Delivery — $15 Direct Courier', icon: Truck, code: 'IQ' },
    { text: 'Free Delivery Across Lebanon on Orders Over $150', icon: Sparkles, code: 'OFFER' },
    { text: '100% Guaranteed Pure Mulberry Silk Twill', icon: ShieldCheck, code: 'LUXE' },
  ];

  return (
    <div className="w-full bg-primary text-[#fefefb] text-xs font-medium tracking-wide overflow-hidden border-b border-[#6E3D52] select-none">
      <div className="max-w-7xl mx-auto py-2.5 px-4">
        
        {/* Desktop Ticker view */}
        {STORE_FEATURES.enableShippingDestination && (
        <div className="hidden md:flex items-center justify-between text-xs font-light">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 opacity-90">
              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#6E3D52] text-white/95 tracking-wider">
                LB
              </span>
              Lebanon Delivery — $5
            </span>
            <span className="text-white/40">•</span>
            <span className="flex items-center gap-1.5 opacity-90">
              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#6E3D52] text-white/95 tracking-wider">
                US
              </span>
              USA Shipping — $30
            </span>
            <span className="text-white/40">•</span>
            <span className="flex items-center gap-1.5 opacity-90">
              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#6E3D52] text-white/95 tracking-wider">
                IQ
              </span>
              Iraq Delivery — $15
            </span>
          </div>

          <div className="flex items-center gap-5 text-[11px] text-white/80">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              Free shipping on orders over $150
            </span>
            <span className="text-white/30">|</span>
            <span className="hover:text-white transition-colors cursor-pointer">
              Handcrafted in Bursa, Turkey
            </span>
          </div>
        </div>
        )}

        {/* Mobile Smooth Auto-scrolling Marquee */}
        <div className="md:hidden flex overflow-x-hidden relative">
          <div className="animate-marquee whitespace-nowrap flex items-center gap-8">
            {tickerItems.concat(tickerItems).map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="flex items-center gap-2 text-white/95 text-[11px]">
                  <Icon className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                  <span>{item.text}</span>
                  <span className="text-white/30 ml-2">•</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
