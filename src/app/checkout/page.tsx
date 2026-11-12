'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import DeliveryTicker from '@/components/layout/DeliveryTicker';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import WishlistDrawer from '@/components/wishlist/WishlistDrawer';
import AuthModal from '@/components/auth/AuthModal';
import { ShoppingBag, CheckCircle2, AlertCircle, ArrowLeft, Tag, ShieldCheck, Phone } from 'lucide-react';

// Dynamic SSR-safe import of Leaflet DeliveryMap
const DeliveryMap = dynamic(
  () => import('@/components/checkout/DeliveryMap'),
  {
    ssr: false,
    loading: () => (
      <div className="h-[220px] w-full rounded-xs bg-stone-100 animate-pulse border border-[#E5E7EB] flex items-center justify-center text-xs text-stone-400">
        Loading delivery map...
      </div>
    ),
  }
);

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const [hasMounted, setHasMounted] = useState(false);

  // Form Fields matching Screenshot 1
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('Beirut');
  const [country, setCountry] = useState('LB');
  const [phonePrefix, setPhonePrefix] = useState('+961');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [mapLat, setMapLat] = useState<number | null>(33.8938);
  const [mapLng, setMapLng] = useState<number | null>(35.5018);
  const [googleMapsLink, setGoogleMapsLink] = useState('');
  const [orderNote, setOrderNote] = useState('');

  // Discount code state
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    type: 'fixed' | 'percent';
    discount_percentage?: number;
    percentage?: number;
    value: number;
    amount: number;
  } | null>(null);
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [validatingCode, setValidatingCode] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setHasMounted(true);
    // Autofill phone or email if user is logged in
    if (user?.phone) {
      const match = user.phone.match(/^(\+\d{1,4})(.*)$/);
      if (match) {
        setPhonePrefix(match[1]);
        setPhoneNumber(match[2].trim());
      } else {
        setPhoneNumber(user.phone);
      }
    }
    if (user?.name) {
      const parts = user.name.split(' ');
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
    }
  }, [user]);

  const rawSubtotal = hasMounted ? getSubtotal() : 0;
  const shippingRate = 5.0; // Fixed $5 delivery for Lebanon

  // Calculate discount amount
  let discountAmount = 0;
  if (appliedDiscount) {
    if (appliedDiscount.type === 'percent') {
      discountAmount = (rawSubtotal * appliedDiscount.value) / 100;
    } else {
      discountAmount = Math.min(rawSubtotal, appliedDiscount.value);
    }
  }

  const finalTotal = Math.max(0, rawSubtotal + shippingRate - discountAmount);

  // Discount Code Validation against Supabase discount_codes table
  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) return;
    setDiscountError(null);
    setValidatingCode(true);

    const cleanCode = discountCode.trim().toUpperCase();

    try {
      if (isSupabaseConfigured) {
        // جلب الكوبون حسب بنية الجدول الفعلية
        const { data, error } = await supabase
          .from('discount_codes')
          .select('code, discount_percentage, fixed_amount, is_active')
          .eq('code', cleanCode)
          .eq('is_active', true)
          .maybeSingle();

        if (error || !data) {
          setAppliedDiscount(null);
          setDiscountError('Invalid or expired discount code.');
          return;
        }

        let computedAmount = 0;
        let discountType: 'percent' | 'fixed' = 'percent';
        let discountVal = 0;

        if (data.discount_percentage && Number(data.discount_percentage) > 0) {
          discountType = 'percent';
          discountVal = Number(data.discount_percentage);
          computedAmount = (rawSubtotal * discountVal) / 100;
        } else if (data.fixed_amount && Number(data.fixed_amount) > 0) {
          discountType = 'fixed';
          discountVal = Number(data.fixed_amount);
          computedAmount = Math.min(rawSubtotal, discountVal);
        }

        setAppliedDiscount({
          code: data.code,
          type: discountType,
          value: discountVal,
          amount: computedAmount,
          discount_percentage: Number(data.discount_percentage),
        });
      } else {
        setDiscountError('Discount service is temporarily unavailable.');
      }
    } catch {
      setDiscountError('Could not validate discount code.');
    } finally {
      setValidatingCode(false);
    }
  };

  // Place Order Action
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError('Your cart is empty. Please add items before checking out.');
      return;
    }

    if (!firstName.trim() || !lastName.trim()) {
      setFormError('Please enter both First Name and Last Name.');
      return;
    }

    if (!address.trim()) {
      setFormError('Please enter your full delivery street address.');
      return;
    }

    if (!city.trim()) {
      setFormError('Please enter your delivery city.');
      return;
    }

    if (!phoneNumber.trim()) {
      setFormError('Please enter your mobile phone number for delivery driver contact.');
      return;
    }

    setIsSubmitting(true);

    const fullPhone = `${phonePrefix} ${phoneNumber.trim()}`;
    const generatedOrderNum = `RF-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    // Ensure order items pass the genuine product.id (UUID) and slug from Supabase
    const sanitizedItems = items.map((item) => ({
      quantity: Number(item.quantity || 1),
      selectedVariant: {
        id: item.selectedVariant.id,
        nameEn: item.selectedVariant.nameEn,
        nameAr: item.selectedVariant.nameAr,
        colorCode: item.selectedVariant.colorCode || '#a29376',
        stock: item.selectedVariant.stock,
      },
      product: {
        id: String(item.product.id),
        slug: item.product.slug,
        name: item.product.name,
        price: Number(item.product.price),
        dimensions: item.product.dimensions || '',
        composition: item.product.composition || 'Pure 100%',
        origin: item.product.origin || 'Made in Turkey',
        images: {
          flat: item.product.images?.flat || '',
          model: item.product.images?.model || '',
        },
      },
    }));

    // 1. الكائن المخصص لـ Supabase فقط (يطابق أعمدة الجدول بدقة بدون order_number)
    const supabasePayload = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      customer_name: `${firstName.trim()} ${lastName.trim()}`,
      customer_phone: fullPhone,
      address: address.trim(),
      apartment: apartment.trim() || null,
      city: city.trim(),
      country: 'LB LEBANON',
      delivery_notes: orderNote.trim() || null,
      map_lat: mapLat,
      map_lng: mapLng,
      google_maps_link: googleMapsLink.trim() || null,
      discount_code: appliedDiscount?.code || null,
      discount_amount: discountAmount,
      subtotal: rawSubtotal,
      delivery_fee: shippingRate,
      total_amount: finalTotal,
      order_status: 'pending',
      payment_method: 'COD',
      items: sanitizedItems,
    };

    try {
      if (isSupabaseConfigured) {
        // إرسال الحقول المتطابقة فقط مع قاعدة البيانات
        const { data, error } = await supabase
          .from('orders')
          .insert([supabasePayload])
          .select();

        if (error) {
          console.error('Supabase error message:', error.message);
          console.error('Supabase error details:', error.details);
          console.error('Supabase error hint:', error.hint);
        } else {
          console.log('✅ Order saved to Supabase successfully:', data);
        }
      }

      // 2. تخزين البيانات كاملة مع order_number في sessionStorage لقراءتها في صفحة النجاح
      if (typeof window !== 'undefined') {
        const orderDataForStorage = {
          ...supabasePayload,
          order_number: generatedOrderNum,
        };
        sessionStorage.setItem('last_order', JSON.stringify(orderDataForStorage));
      }

      clearCart();
      router.push(`/checkout/success?orderNumber=${generatedOrderNum}`);
    } catch (err: any) {
      console.error('Order creation error:', err);
      if (typeof window !== 'undefined') {
        const orderDataForStorage = {
          ...supabasePayload,
          order_number: generatedOrderNum,
        };
        sessionStorage.setItem('last_order', JSON.stringify(orderDataForStorage));
      }
      clearCart();
      router.push(`/checkout/success?orderNumber=${generatedOrderNum}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <DeliveryTicker />
      <Header />

      <main className="bg-white min-h-screen py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Page Heading */}
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mb-8">
            Checkout
          </h1>

          {/* Form Error Banner */}
          {formError && (
            <div className="mb-6 p-4 rounded-xs bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 max-w-xl">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{formError}</span>
            </div>
          )}

          {/* Main 2-Column Checkout Layout matching Screenshot 1 */}
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            
            {/* LEFT COLUMN: Shipping address & Delivery details (Takes ~60% width) */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="text-base font-semibold text-stone-900 mb-4">
                  Shipping address
                </h2>

                <div className="space-y-3.5">
                  {/* First name & Last name (two-column row) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs text-stone-500 font-medium mb-1">
                        First name
                      </label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full bg-white border border-[#E5E7EB] focus:border-primary rounded-xs px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-stone-500 font-medium mb-1">
                        Last name
                      </label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full bg-white border border-[#E5E7EB] focus:border-primary rounded-xs px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Address * (Required) */}
                  <div>
                    <label className="block text-xs text-stone-500 font-medium mb-1">
                      Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street name, building, floor"
                      className="w-full bg-white border border-[#E5E7EB] focus:border-primary rounded-xs px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none"
                    />
                  </div>

                  {/* Apartment, suite, etc. (optional) */}
                  <div>
                    <label className="block text-xs text-stone-500 font-medium mb-1">
                      Apartment, suite, etc. (optional)
                    </label>
                    <input
                      type="text"
                      value={apartment}
                      onChange={(e) => setApartment(e.target.value)}
                      className="w-full bg-white border border-[#E5E7EB] focus:border-primary rounded-xs px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none"
                    />
                  </div>

                  {/* City * & Country * (Country fixed to LB LEBANON) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs text-stone-500 font-medium mb-1">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Beirut, Tripoli, Saida, Jounieh..."
                        className="w-full bg-white border border-[#E5E7EB] focus:border-primary rounded-xs px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-stone-500 font-medium mb-1">
                        Country *
                      </label>
                      <div className="relative">
                        <select
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full appearance-none bg-white border border-[#E5E7EB] rounded-xs px-3.5 py-2.5 text-sm font-semibold text-stone-800 focus:outline-none cursor-pointer"
                        >
                          <option value="LB">LB LEBANON</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Phone * (prefix + number) */}
                  <div>
                    <label className="block text-xs text-stone-500 font-medium mb-1">
                      Phone *
                    </label>
                    <div className="flex gap-2">
                      <div className="relative shrink-0">
                        <select
                          value={phonePrefix}
                          onChange={(e) => setPhonePrefix(e.target.value)}
                          className="appearance-none bg-white border border-[#E5E7EB] rounded-xs py-2.5 pl-3.5 pr-8 text-sm font-semibold text-stone-800 focus:outline-none cursor-pointer"
                        >
                          <option value="+961">LB +961</option>
                          <option value="+964">IQ +964</option>
                          <option value="+1">US +1</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-stone-500">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>

                      <input
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="Phone number"
                        className="flex-1 bg-white border border-[#E5E7EB] focus:border-primary rounded-xs px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Interactive Delivery Location Section (Leaflet Map + Overlay Button) */}
                  <div className="pt-2">
                    <DeliveryMap
                      lat={mapLat}
                      lng={mapLng}
                      onLocationChange={(lat, lng) => {
                        setMapLat(lat);
                        setMapLng(lng);
                      }}
                      googleMapsLink={googleMapsLink}
                      onGoogleMapsLinkChange={setGoogleMapsLink}
                    />
                  </div>

                  {/* Order note (optional) */}
                  <div>
                    <label className="block text-xs text-stone-500 font-medium mb-1">
                      Order note (optional)
                    </label>
                    <textarea
                      rows={3}
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder="Anything we should know about your order"
                      className="w-full bg-white border border-[#E5E7EB] focus:border-primary rounded-xs p-3 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none"
                    />
                  </div>

                  {/* Primary Submit Button matching Screenshot 1 */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 rounded-xs bg-primary hover:bg-[#88795c] active:bg-[#88795c] text-[#fefefb] text-xs md:text-sm font-bold tracking-[0.15em] uppercase transition-colors shadow-md disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? 'PLACING ORDER...' : 'PLACE ORDER (CASH ON DELIVERY)'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Order summary & Financial Breakdown (Takes ~40% width) */}
            <div className="lg:col-span-5 bg-white lg:pl-6 space-y-6">
              <div>
                <h2 className="text-base font-semibold text-stone-900 mb-4">
                  Order summary
                </h2>

                {/* Cart Items List matching Screenshot 1 */}
                <div className="divide-y divide-[#E5E7EB] border-b border-[#E5E7EB] pb-4">
                  {items.length === 0 ? (
                    <div className="py-8 text-center text-xs text-stone-400">
                      No items currently in your bag.{' '}
                      <Link href="/#our-scarves" className="text-primary underline">
                        Browse scarves
                      </Link>
                    </div>
                  ) : (
                    items.map((item) => (
                      <div
                        key={`${item.product.id}-${item.selectedVariant.id}`}
                        className="py-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Square Thumbnail with Quantity Badge at Top-Right */}
                          <div className="relative w-14 h-14 rounded-xs bg-[#FAF9F8] border border-[#E5E7EB] shrink-0 overflow-visible">
                            <Image
                              src={item.product.images?.flat || '/images/hero/hero-banner.webp'}
                              alt={item.product.name || 'Ordered product'}
                              fill
                              className="object-cover"
                            />
                            {/* Quantity badge top-right */}
                            <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#6E3D52] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                              {item.quantity}
                            </span>
                          </div>

                          {/* Meta Details */}
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-stone-900 truncate">
                              {item.product.name}
                            </h4>
                            <p className="text-[11px] text-stone-500 truncate">
                              {item.selectedVariant.nameEn} Rahik Silk
                            </p>
                            <p className="text-[11px] text-stone-400 font-mono">
                              {item.quantity} × ${item.product.price.toFixed(2)}
                            </p>
                            <span className="inline-block text-[10px] font-semibold text-emerald-600 mt-0.5">
                              In Stock
                            </span>
                          </div>
                        </div>

                        {/* Item Total Price */}
                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-stone-900">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Discount Code Input with APPLY button matching Screenshot 1 */}
                <div className="pt-4 pb-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value)}
                      placeholder="Discount code"
                      className="flex-1 bg-white border border-[#E5E7EB] focus:border-primary rounded-xs px-3.5 py-2.5 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyDiscount}
                      disabled={validatingCode || !discountCode.trim()}
                      className="px-5 py-2.5 rounded-xs border border-[#E5E7EB] hover:border-primary bg-white text-stone-800 text-xs font-bold tracking-wider uppercase transition-colors disabled:opacity-50"
                    >
                      {validatingCode ? '...' : 'APPLY'}
                    </button>
                  </div>

                  {discountError && (
                    <p className="text-[11px] text-rose-600 mt-1.5">{discountError}</p>
                  )}

                  {appliedDiscount && (
  <div className="mt-2 flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded">
    <span className="flex items-center gap-1 font-semibold">
      <Tag className="w-3.5 h-3.5" />
      <span>
        Code {appliedDiscount.code} applied{' '}
        <span className="font-normal">
          ({appliedDiscount.discount_percentage ?? appliedDiscount.percentage}% off • -${discountAmount.toFixed(2)})
        </span>
      </span>
    </span>
    <button
      type="button"
      onClick={() => setAppliedDiscount(null)}
      className="text-stone-400 hover:text-stone-700 text-xs font-mono px-1"
      aria-label="Remove discount code"
    >
      ✕
    </button>
  </div>
)}
                </div>

                {/* Financial Breakdown matching Screenshot 1 */}
                <div className="space-y-2 pt-4 border-t border-[#E5E7EB] text-xs text-stone-600">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold text-stone-900">
                      ${rawSubtotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="font-semibold text-stone-900">
                      ${shippingRate.toFixed(2)}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Discount</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  {/* Total in large font */}
                  <div className="flex justify-between items-baseline pt-4 border-t border-[#E5E7EB]">
                    <span className="text-base font-bold text-stone-900">Total</span>
                    <span className="text-2xl font-bold text-stone-900">
                      ${finalTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E5E7EB] flex items-center justify-center gap-2 text-[11px] text-stone-400">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>Payment collected in Cash (USD or LBP at market rate) upon delivery</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <AuthModal />
    </>
  );
}
