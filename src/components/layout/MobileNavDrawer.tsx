'use client';

import React from 'react';
import Link from 'next/link';
import { X, Globe, Phone, Sparkles, Heart, ShoppingBag, UserCheck } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore } from '@/store/cartStore';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileNavDrawer({ isOpen, onClose }: MobileNavDrawerProps) {
  const { openAuth, user } = useAuthStore();
  const { openWishlist, getItemCount: getWishlistCount } = useWishlistStore();
  const { openCart, getItemCount: getCartCount } = useCartStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between z-10 p-6 overflow-y-auto animate-in slide-in-from-left duration-300">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-6 border-b border-[#EAE6DF]">
            <div>
              <div className="font-serif text-2xl font-light tracking-[0.15em] text-[#1A1A1A]">
                ROSALIE
              </div>
              <p className="text-[10px] text-[#7A4B63] tracking-widest uppercase mt-0.5">
                Stories Woven in Silk
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-stone-500 hover:text-black rounded-full hover:bg-stone-100 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Action Pills */}
          <div className="grid grid-cols-3 gap-2 my-5 text-center text-xs">
            <button
              onClick={() => {
                onClose();
                openAuth();
              }}
              className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-[#EAE6DF] hover:border-[#7A4B63] transition-colors bg-[#FAF8F8]"
            >
              <UserCheck className="w-4 h-4 text-[#7A4B63] mb-1" />
              <span className="text-[11px] font-medium text-[#1A1A1A]">
                {user ? 'Account' : 'Login'}
              </span>
            </button>

            <button
              onClick={() => {
                onClose();
                openWishlist();
              }}
              className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-[#EAE6DF] hover:border-[#7A4B63] transition-colors bg-[#FAF8F8] relative"
            >
              <Heart className="w-4 h-4 text-[#7A4B63] mb-1" />
              <span className="text-[11px] font-medium text-[#1A1A1A]">Wishlist</span>
              {getWishlistCount() > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#7A4B63] text-white text-[9px] flex items-center justify-center font-bold">
                  {getWishlistCount()}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                onClose();
                openCart();
              }}
              className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-[#EAE6DF] hover:border-[#7A4B63] transition-colors bg-[#FAF8F8] relative"
            >
              <ShoppingBag className="w-4 h-4 text-[#7A4B63] mb-1" />
              <span className="text-[11px] font-medium text-[#1A1A1A]">Cart</span>
              {getCartCount() > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#7A4B63] text-white text-[9px] flex items-center justify-center font-bold">
                  {getCartCount()}
                </span>
              )}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-4 pt-2">
            {[
              { href: '/', label: 'HOME', labelAr: 'الرئيسية' },
              { href: '/#our-scarves', label: 'OUR SCARVES', labelAr: 'مجموعتنا' },
              { href: '/#new-arrivals', label: 'NEW ARRIVALS', labelAr: 'وصل حديثاً' },
              { href: '/#about-rosalie', label: 'ABOUT ROSALIE', labelAr: 'عن روزالي' },
              { href: '/#faq', label: 'FREQUENTLY ASKED QUESTIONS', labelAr: 'الأسئلة الشائعة' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className="flex items-center justify-between text-sm font-medium tracking-wider text-[#1A1A1A] hover:text-[#7A4B63] py-2 border-b border-stone-100 transition-colors"
              >
                <span>{link.label}</span>
                <span className="text-xs text-[#7A4B63] opacity-60 font-sans">{link.labelAr}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Drawer Footer */}
        <div className="pt-6 border-t border-[#EAE6DF] space-y-4">
          <div className="bg-[#FAF8F8] p-3 rounded-lg border border-[#EAE6DF] text-xs space-y-1.5 text-stone-600">
            <div className="flex items-center justify-between font-semibold text-[#1A1A1A]">
              <span>Lebanon Express: $5</span>
              <span className="text-[10px] bg-green-100 text-green-800 px-1.5 py-0.5 rounded">
                24-48h
              </span>
            </div>
            <p className="text-[11px]">USA Shipping: $30 • Iraq: $15</p>
          </div>

          <a
            href="https://wa.me/96170000000?text=Hello%20Rosalie%20Foulard%2C%20I%20have%20an%20inquiry%20about%20your%20silk%20scarves"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-md bg-[#25D366] text-white font-medium text-xs tracking-wide shadow-sm hover:bg-[#1EBE5D] transition-colors"
          >
            <Phone className="w-4 h-4" />
            WhatsApp Boutique Concierge
          </a>

          <div className="flex items-center justify-between text-[11px] text-stone-400">
            <span>Currency: USD ($)</span>
            <span>English / العربية</span>
          </div>
        </div>
      </div>
    </div>
  );
}
