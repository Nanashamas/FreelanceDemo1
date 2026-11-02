'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Gift, 
  Truck, 
  MessageSquare, 
  ChevronRight 
} from 'lucide-react';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';

const MERCHANT_PHONE = '96170536361';

interface WhatsAppOption {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  message: string;
}

const PRESET_OPTIONS: WhatsAppOption[] = [
  {
    id: 'styling',
    title: 'Styling & Fabric Advice',
    subtitle: 'Ask about dimensions, colors, or silk fabric',
    icon: Sparkles,
    message: 'Hello Alsirat team! I would like some advice on choosing a silk foulard from your collection.',
  },
  {
    id: 'gifting',
    title: 'Luxury Gift Packaging',
    subtitle: 'Order as a gift with boutique packaging',
    icon: Gift,
    message: 'Hello! I am looking to order a foulard as a gift. What gift packaging options do you provide?',
  },
  {
    id: 'shipping',
    title: 'Delivery Times & Areas',
    subtitle: 'Check delivery timeline to your city',
    icon: Truck,
    message: 'Hello! How fast can an order be delivered to my address in Lebanon?',
  },
  {
    id: 'general',
    title: 'General Inquiry',
    subtitle: 'Speak directly with our concierge',
    icon: MessageSquare,
    message: 'Hello Alsirat Foulard, I have a question regarding your store.',
  },
];

export default function WhatsAppWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (widgetRef.current && !widgetRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSelectOption = (message: string) => {
    const url = `https://wa.me/${MERCHANT_PHONE}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <div ref={widgetRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* 1. Expandable Popup Card */}
      {isOpen && (
        <div className="mb-3 w-[340px] max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-2xl border border-stone-200/90 overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200">
          
          {/* Header */}
          <div className="bg-[#a29376] p-4 text-[#fefefb] relative">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-3.5 right-3.5 text-stone-200 hover:text-white p-1 transition-colors"
              aria-label="Close chat menu"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-serif text-sm font-semibold tracking-wide">Alsirat Concierge</h3>
                {/* <p className="text-[11px] text-stone-200 flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Typically replies within minutes
                </p> */}
              </div>
            </div>
          </div>

          {/* Prompt */}
          <div className="px-4 py-2.5 bg-[#FAF9F8] border-b border-stone-100 text-[11px] text-stone-500 font-medium">
            How can our boutique assist you today?
          </div>

          {/* Options List */}
          <div className="p-2 space-y-1">
            {PRESET_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectOption(opt.message)}
                  className="w-full text-left p-2.5 rounded-lg hover:bg-stone-50 transition-colors flex items-center justify-between group border border-transparent hover:border-stone-200/60"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-[#FAF9F8] group-hover:bg-[#a29376]/10 text-[#a29376] flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-stone-900 block truncate">
                        {opt.title}
                      </span>
                      <span className="text-[10px] text-stone-500 block truncate">
                        {opt.subtitle}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-stone-300 group-hover:text-[#a29376] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                </button>
              );
            })}
          </div>

          {/* Direct Link Footer */}
          <div className="p-2.5 bg-stone-50 border-t border-stone-100 text-center">
            <button
              type="button"
              onClick={() => handleSelectOption('Hello Alsirat Foulard team!')}
              className="text-[11px] font-semibold text-[#a29376] hover:text-[#88795c] hover:underline"
            >
              Or open blank chat directly →
            </button>
          </div>

        </div>
      )}

      {/* 2. Floating Action Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-14 h-14 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none"
        aria-label="Open WhatsApp assistance"
      >
        {isOpen ? (
          <X className="w-6 h-6 stroke-[2.5]" />
        ) : (
          <WhatsAppIcon className="w-7 h-7 text-white" />
        )}
      </button>
    </div>
  );
}