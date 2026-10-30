'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  X, 
  ShoppingBag, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  MessageCircle, 
  CheckCircle2, 
  Plus, 
  Minus, 
  Trash2 
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { SHIPPING_ZONES } from '@/data/products';
import { STORE_FEATURES } from '@/config/features';

export default function CartDrawer() {
  const router = useRouter();
  const {
    items,
    isOpen,
    closeCart,
    selectedShippingZone,
    setShippingZone,
    getSubtotal,
    getShippingCost,
    getTotal,
    freeShippingThreshold,
    updateQuantity,
    removeItem, // تم تصحيح الاسم هنا من removeFromCart إلى removeItem
  } = useCartStore();

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  if (!isOpen) return null;

  const subtotal = getSubtotal();
  const shippingCost = getShippingCost();
  const total = getTotal();
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  // Generate WhatsApp order message
  const handleWhatsAppOrder = () => {
    const itemsText = items
      .map(
        (item, idx) =>
          `${idx + 1}. *${item.product.name}* (${item.selectedVariant?.nameEn || 'Default'}) x${item.quantity} - $${(
            item.product.price * item.quantity
          ).toFixed(2)}`
      )
      .join('%0A');

    const msg = `*ROSALIE FOULARD - NEW ORDER INQUIRY*%0A------------------------------%0A${itemsText}%0A------------------------------%0A*Subtotal:* $${subtotal.toFixed(
      2
    )}%0A*Destination:* ${selectedShippingZone.name} ($${shippingCost.toFixed(
      2
    )})%0A*Total Order Value:* $${total.toFixed(
      2
    )}%0A------------------------------%0APlease provide your full delivery name, address, and mobile number to confirm dispatch.`;

    window.open(`https://wa.me/96170000000?text=${msg}`, '_blank');
  };

  const handleStandardCheckout = () => {
    closeCart();
    router.push('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      {/* Slide-in Sheet */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#EAE6DF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#7A4B63]" />
            <h2 className="font-serif text-xl text-[#1A1A1A] font-medium tracking-wide">
              Your Shopping Bag
            </h2>
            <span className="text-xs text-stone-400 font-mono">
              ({items.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>

          <button
            onClick={closeCart}
            className="p-1.5 text-stone-400 hover:text-black rounded-full hover:bg-stone-100 transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Tier Progress Bar */}
        {STORE_FEATURES.enableFreeShippingProgressBar && (
        <div className="px-6 py-3.5 bg-[#FAF8F8] border-b border-[#EAE6DF] text-xs">
          <div className="flex items-center justify-between font-medium text-stone-700 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              {amountToFreeShipping > 0 ? (
                <>Add <strong className="text-[#7A4B63]">${amountToFreeShipping.toFixed(2)}</strong> more for FREE delivery</>
              ) : (
                <span className="text-emerald-700 font-semibold">
                  Congratulations! You unlocked FREE Delivery!
                </span>
              )}
            </span>
            <span className="text-[11px] font-mono text-stone-500">{progressPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#7A4B63] transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        )}

        {/* Body / Items List */}
        <div className="flex-1 overflow-y-auto px-6 divide-y divide-stone-100">
          {orderComplete ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="font-serif text-2xl text-stone-900 font-light">
                Thank You for Your Order
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed max-w-xs">
                Your order has been recorded. Our team will contact you via WhatsApp / SMS as soon as your parcel is packed and dispatched.
              </p>
              <button
                onClick={() => {
                  setOrderComplete(false);
                  closeCart();
                }}
                className="px-6 py-2.5 rounded bg-[#7A4B63] text-white text-xs font-semibold tracking-wider uppercase mt-4"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#FAF5F7] text-[#7A4B63] flex items-center justify-center">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl text-stone-900 font-light">
                Your Bag is Empty
              </h3>
              <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
                Explore our signature 100% Turkish silk foulards and discover timeless elegance.
              </p>
              <button
                onClick={closeCart}
                className="px-6 py-2.5 rounded bg-[#7A4B63] hover:bg-[#5D3346] text-white text-xs font-semibold tracking-wider uppercase transition-colors"
              >
                Browse Our Scarves
              </button>
            </div>
          ) : (
            items.map((item) => {
              // قراءة آمنة مع دعم أسماء حقول TypeScript وقاعدة البيانات دون أخطاء
              const rawProduct = item.product as any;
              const availableStock: number =
                item.selectedVariant?.stock ??
                rawProduct?.stock_quantity ??
                rawProduct?.inventory ??
                1;
              const isMaxReached = item.quantity >= availableStock;

              // قراءة مسار الصورة بأمان كامل
              const imageSrc =
                item.product.images?.flat ||
                rawProduct?.image_flat ||
                '/images/products/placeholder.jpg';

              return (
                <div
                  key={`${item.product.id}-${item.selectedVariant?.id || 'default'}`}
                  className="py-4 flex gap-4 items-center"
                >
                  {/* Product Thumbnail */}
                  <div className="relative w-16 h-16 rounded overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                    <Image
                      src={imageSrc}
                      alt={item.product.name || 'Silk scarf'}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Details & Counter */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-1">
                      <div>
                        <h4 className="text-xs font-medium text-stone-900 truncate">
                          {item.product.name}
                        </h4>
                        <p className="text-[11px] text-stone-500">
                          {item.selectedVariant?.nameEn || '145 × 145 cm'}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-stone-900">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2.5">
                      {/* Quantity Controller with Max Stock Protection */}
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center border border-stone-200 rounded">
                          <button
                            type="button"
                            onClick={() => {
                              if (item.quantity > 1) {
                                updateQuantity(item.product.id, item.selectedVariant.id, item.quantity - 1);
                              } else {
                                removeItem(item.product.id, item.selectedVariant.id);
                              }
                            }}
                            className="p-1 hover:bg-stone-100 text-stone-600 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>

                          <span className="px-2 text-xs font-medium text-stone-800">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            disabled={isMaxReached}
                            onClick={() => {
                              if (!isMaxReached) {
                                updateQuantity(item.product.id, item.selectedVariant.id, item.quantity + 1);
                              }
                            }}
                            className={`p-1 transition-colors ${
                              isMaxReached
                                ? 'opacity-30 cursor-not-allowed bg-stone-50 text-stone-400'
                                : 'hover:bg-stone-100 text-stone-600'
                            }`}
                            aria-label="Increase quantity"
                            title={isMaxReached ? 'Maximum stock reached' : 'Increase quantity'}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* شارة توضيحية للحد الأقصى */}
                        {isMaxReached && (
                          <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-medium">
                            Max {availableStock}
                          </span>
                        )}
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id, item.selectedVariant.id)}
                        className="text-stone-400 hover:text-red-500 p-1 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer / Summary & Actions */}
        {items.length > 0 && !orderComplete && (
          <div className="px-6 py-5 bg-[#FAF8F8] border-t border-[#EAE6DF] space-y-4">
            {/* Destination Rate Selector */}
            {STORE_FEATURES.enableShippingDestination && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-stone-700 tracking-wider uppercase flex items-center justify-between">
                <span>Shipping Destination</span>
                <span className="text-[#7A4B63] font-normal lowercase">
                  est. {selectedShippingZone.estimatedDays}
                </span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {SHIPPING_ZONES.map((zone) => (
                  <button
                    key={zone.id}
                    onClick={() => setShippingZone(zone)}
                    className={`py-1.5 px-2 rounded text-[11px] font-medium border text-center transition-colors ${
                      selectedShippingZone.id === zone.id
                        ? 'bg-[#7A4B63] text-white border-[#7A4B63]'
                        : 'bg-white text-stone-700 border-[#EAE6DF] hover:border-stone-400'
                    }`}
                  >
                    <div>{zone.code}</div>
                    <div className="text-[10px] opacity-80">${zone.rate}</div>
                  </button>
                ))}
              </div>
            </div>
            )}

            {/* Price Calculations */}
            <div className="space-y-1.5 text-xs text-stone-600 pt-2 border-t border-stone-200">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-stone-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>{selectedShippingZone.name}</span>
                <span>
                  {shippingCost === 0 ? (
                    <span className="text-emerald-700 font-semibold">FREE</span>
                  ) : (
                    `$${shippingCost.toFixed(2)}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#1A1A1A] pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* 1-Click WhatsApp Quick Order CTA */}
            {STORE_FEATURES.enableWhatsAppOrderButton && (
            <button
              onClick={handleWhatsAppOrder}
              className="w-full flex items-center justify-center gap-2 py-3 rounded bg-[#25D366] hover:bg-[#20ba5a] text-white font-medium text-xs tracking-wider uppercase shadow-sm transition-all hover:scale-[1.01]"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>1-Click Order via WhatsApp</span>
            </button>
            )}

            {/* Standard Checkout Button */}
            <button
              onClick={handleStandardCheckout}
              disabled={isCheckingOut}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded bg-[#7A4B63] hover:bg-[#5D3346] text-white font-semibold text-xs tracking-widest uppercase transition-colors shadow-sm disabled:opacity-50"
            >
              {isCheckingOut ? (
                <span>Processing Order...</span>
              ) : (
                <>
                  <span>PROCEED TO CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[10px] text-stone-500 font-light text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-[#7A4B63]" />
              <span>Guaranteed Authentic Bursa Silk • Secure Inspection</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}