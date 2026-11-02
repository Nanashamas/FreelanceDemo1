'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import DeliveryTicker from '@/components/layout/DeliveryTicker';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import { 
  CheckCircle2, 
  MessageCircle, 
  ArrowRight, 
  Truck, 
  User, 
  Phone, 
  MapPin, 
  Compass, 
  FileText, 
  ShoppingBag, 
  Receipt,
  Tag,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';

const MERCHANT_PHONE = '96170536361'; // رقم واتساب المتجر الرسمي

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const fallbackOrderNumber = searchParams.get('orderNumber') || 'RF-CONFIRMED';
  const [orderData, setOrderData] = useState<any>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('last_order');
      if (stored) {
        try {
          setOrderData(JSON.parse(stored));
        } catch (e) {
          console.error('Error parsing last_order:', e);
        }
      }
      setHasLoaded(true);
    }
  }, []);

  const orderNumber = orderData?.order_number || fallbackOrderNumber;

  // الحسابات المالية الدقيقة من الداتا المخزنة
  const subtotal = Number(orderData?.subtotal ?? 0).toFixed(2);
  const deliveryFee = Number(orderData?.delivery_fee ?? 5).toFixed(2);
  const discountAmount = Number(orderData?.discount_amount ?? 0).toFixed(2);
  const totalAmount = Number(
    orderData?.total_amount ?? 
    orderData?.total ?? 
    (Number(subtotal) + Number(deliveryFee) - Number(discountAmount))
  ).toFixed(2);

  // استخراج المنتجات بدقة متطابقة مع بنية sanitizedItems
  const items: any[] = orderData?.items || [];

  // تجهيز نص المنتجات لرسالة الواتساب
  // 1. تجهيز نص المنتجات بدون نجوم
  const itemsWhatsAppText = items.length > 0
    ? items.map((item) => {
        const name = item.product?.name || item.name || 'Alsirat Foulard';
        const variant = item.selectedVariant?.nameEn || item.selectedVariant?.nameAr || item.color || '';
        const qty = item.quantity || 1;
        const price = Number(item.product?.price || item.price || 0);
        const itemTotal = (price * qty).toFixed(2);
        return `   • ${name}\n     ${variant ? `Edition: ${variant} | ` : ''}Qty: ${qty} × $${price.toFixed(2)} = $${itemTotal}`;
      }).join('\n\n')
    : '   • 1x Alsirat Foulard Piece';

  // 2. صياغة الرسالة الكاملة بدون أي نجوم (*)
  const whatsAppMessage = 
`✦ ALSIRAT FOULARD — NEW ORDER ✦
Order Ref: #${orderNumber}
─────────────────────────

CUSTOMER & DELIVERY
• Name: ${orderData?.customer_name || `${orderData?.first_name || ''} ${orderData?.last_name || ''}`}
• Phone: ${orderData?.customer_phone || 'N/A'}
• Address: ${orderData?.address || ''}${orderData?.apartment ? ` (Apt: ${orderData.apartment})` : ''}
• City / Country: ${orderData?.city || 'Beirut'}, ${orderData?.country || 'LB LEBANON'}
${orderData?.google_maps_link ? `• Location Map: ${orderData.google_maps_link}\n` : ''}${orderData?.delivery_notes ? `• Order Note: "${orderData.delivery_notes}"\n` : ''}
─────────────────────────

ORDERED PIECES
${itemsWhatsAppText}

─────────────────────────

PAYMENT SUMMARY
• Subtotal: $${subtotal}
• Delivery Fee: $${deliveryFee}
${Number(discountAmount) > 0 ? `• Discount (${orderData?.discount_code || 'PROMO'}): -$${discountAmount}\n` : ''}• TOTAL DUE (COD): $${totalAmount} USD

Payment Method: Cash on Delivery
─────────────────────────
Sent directly via Alsirat Online Store`;

  const encodedWhatsAppUrl = `https://wa.me/${MERCHANT_PHONE}?text=${encodeURIComponent(whatsAppMessage)}`;

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xs border border-[#E5E7EB] shadow-md p-6 sm:p-10 text-center">
      
      {/* أيقونة النجاح */}
      <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-100">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <span className="text-[11px] font-bold tracking-[0.25em] text-[#a29376] uppercase">
        THANK YOU FOR YOUR ORDER
      </span>

      <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1 mb-2 font-serif">
        Your Scarf Order is Ready
      </h1>

      <p className="text-xs text-stone-500 max-w-md mx-auto mb-6">
        Order Reference:{' '}
        <strong className="text-stone-900 font-mono tracking-wider font-semibold">
          {orderNumber}
        </strong>
      </p>

      {/* الكارت الشامل لجميع تفاصيل الـ Checkout */}
      <div className="bg-[#FAF9F8] p-4 sm:p-5 rounded-xs border border-[#E5E7EB] text-left text-xs text-stone-600 mb-8 space-y-4">
        
        {/* حالة التوصيل والدفع */}
        <div className="flex items-start gap-2.5 pb-3 border-b border-stone-200/70">
          <Truck className="w-4 h-4 text-[#a29376] mt-0.5 shrink-0" />
          <div>
            <span className="font-semibold text-stone-900 block text-xs">
              Doorstep Delivery Dispatch: 24–48 Hours
            </span>
            <p className="text-stone-500 text-[11px] leading-relaxed mt-0.5">
              Our delivery agency will contact you on your mobile number prior to doorstep delivery. Payment is collected in Cash on Delivery.
            </p>
          </div>
        </div>

        {/* 1. بيانات العميل والتوصيل */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-stone-900 font-semibold text-xs tracking-wide">
            <User className="w-3.5 h-3.5 text-[#a29376]" />
            <span>Recipient & Shipping Information</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-white p-3 rounded-xs border border-stone-200/70 text-[11px]">
            <div>
              <span className="text-stone-400 block text-[10px] uppercase font-medium">Recipient Name</span>
              <span className="font-semibold text-stone-900">
                {orderData?.first_name || 'Noura'} {orderData?.last_name || 'Chamas'}
              </span>
            </div>

            <div>
              <span className="text-stone-400 block text-[10px] uppercase font-medium">Phone Number</span>
              <span className="font-semibold text-stone-900 flex items-center gap-1 mt-0.5">
                <Phone className="w-3 h-3 text-[#a29376]" />
                {orderData?.customer_phone || '+961 71 054 537'}
              </span>
            </div>

            <div className="sm:col-span-2">
              <span className="text-stone-400 block text-[10px] uppercase font-medium">Delivery Address</span>
              <span className="font-medium text-stone-800 flex items-start gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#a29376] mt-0.5 shrink-0" />
                <span>
                  {orderData?.address || 'Street name, building, floor'}
                  {orderData?.apartment ? ` (Apartment/Suite: ${orderData.apartment})` : ''}, {orderData?.city || 'Beirut'} ({orderData?.country || 'LB LEBANON'})
                </span>
              </span>
            </div>

            {/* رابط الخريطة إن وجد */}
            {orderData?.google_maps_link && (
              <div className="sm:col-span-2 pt-1.5 border-t border-stone-100 flex items-center justify-between">
                <span className="text-stone-500 flex items-center gap-1">
                  <Compass className="w-3 h-3 text-[#a29376]" />
                  <span>Pinpoint Delivery Location</span>
                </span>
                <a 
                  href={orderData.google_maps_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#a29376] hover:text-[#88795c] font-semibold text-[11px]"
                >
                  <span>Open Maps</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            )}

            {/* ملاحظات التوصيل إن وجدت */}
            {orderData?.delivery_notes && (
              <div className="sm:col-span-2 pt-1.5 border-t border-stone-100 text-[11px] text-stone-500 flex items-start gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#a29376] mt-0.5 shrink-0" />
                <span>Note: "{orderData.delivery_notes}"</span>
              </div>
            )}
          </div>
        </div>

        {/* 2. تفاصيل القطع المطلوبة مع صورها */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-stone-900 font-semibold text-xs tracking-wide">
            <ShoppingBag className="w-3.5 h-3.5 text-[#a29376]" />
            <span>Ordered Items ({items.length})</span>
          </div>

          <div className="bg-white border border-stone-200/70 rounded-xs divide-y divide-stone-100 p-2.5 text-[11px]">
            {items.length > 0 ? (
              items.map((item, idx) => {
                const name = item.product?.name || item.name || 'Alsirat Foulard';
                const variant = item.selectedVariant?.nameEn || item.selectedVariant?.nameAr || '';
                const qty = item.quantity || 1;
                const unitPrice = Number(item.product?.price || item.price || 0);
                const flatImage = item.product?.images?.flat;

                return (
                  <div key={idx} className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {flatImage ? (
                        <div className="relative w-10 h-10 rounded-xs bg-[#FAF9F8] border border-stone-200 shrink-0 overflow-hidden">
                          <Image
                            src={flatImage}
                            alt={name}
                            fill
                            className="object-contain p-0.5"
                          />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-xs bg-stone-100 flex items-center justify-center shrink-0 text-[10px] text-stone-400">
                          Silk
                        </div>
                      )}

                      <div className="min-w-0">
                        <span className="font-semibold text-stone-900 block truncate">{name}</span>
                        <span className="text-stone-500 text-[10px] block truncate">
                          {variant ? `${variant} Alsirat Foulard • ` : ''}Qty: {qty} × ${unitPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <span className="font-bold text-stone-900 shrink-0">
                      ${(unitPrice * qty).toFixed(2)}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="py-2 text-stone-400 text-center text-xs">
                Items registered in system.
              </div>
            )}
          </div>
        </div>

        {/* 3. الفاتورة المالية التفصيلية */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-stone-900 font-semibold text-xs tracking-wide">
            <Receipt className="w-3.5 h-3.5 text-[#a29376]" />
            <span>Order Summary Breakdown</span>
          </div>

          <div className="bg-white p-3 rounded-xs border border-stone-200/70 space-y-1.5 text-[11px]">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="font-semibold text-stone-900">${subtotal}</span>
            </div>

            <div className="flex justify-between text-stone-600">
              <span>Shipping Fee</span>
              <span className="font-semibold text-stone-900">${deliveryFee}</span>
            </div>

            {Number(discountAmount) > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span className="flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  <span>Discount ({orderData?.discount_code || 'CODE'})</span>
                </span>
                <span>-${discountAmount}</span>
              </div>
            )}

            <div className="pt-2 border-t border-stone-100 flex justify-between items-center text-sm">
              <strong className="text-stone-900 font-serif">Total Amount:</strong>
              <strong className="text-[#a29376] text-base font-bold">${totalAmount} USD</strong>
            </div>
          </div>
        </div>

        <div className="pt-1 flex items-center justify-center gap-1.5 text-[10px] text-stone-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#a29376]" />
          <span>Payment is collected in Cash (USD or LBP at market rate) upon delivery</span>
        </div>

      </div>

      <p className="text-base sm:text-sm font-bold text-stone-900 max-w-md mx-auto mb-6 leading-snug">
  <span className="text-[#a29376] uppercase tracking-wider block text-xs font-extrabold mb-2">
    Action Required
  </span>
  Last Step: Please confirm your order via WhatsApp to dispatch your delivery.
</p>

      {/* زر الواتساب العصري وزر المتابعة */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        

        <Link
          href="/"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xs bg-[#a29376] hover:bg-[#88795c] text-[#fefefb] text-xs font-bold tracking-wider uppercase transition-all active:scale-95"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
            
        <a
          href={encodedWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xs bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold tracking-wider uppercase transition-all shadow-sm hover:shadow active:scale-95"
        >
          <WhatsAppIcon className="w-4 h-4 fill-white" />
          <span>Click to confirm order</span>
        </a>
      </div>
      

    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <>
      <DeliveryTicker />
      <Header />

      <main className="min-h-[75vh] bg-[#FAF9F8] py-12 px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-center py-20 text-stone-400 text-xs">Loading order confirmation...</div>}>
          <CheckoutSuccessContent />
        </Suspense>
      </main>

      <Footer />
    </>
  );
}



// 'use client';

// import React, { useState, useEffect, Suspense } from 'react';
// import Link from 'next/link';
// import { useSearchParams } from 'next/navigation';
// import DeliveryTicker from '@/components/layout/DeliveryTicker';
// import Header from '@/components/layout/Header';
// import Footer from '@/components/layout/Footer';
// import { CheckCircle2, MessageCircle, ArrowRight, Truck } from 'lucide-react';

// function CheckoutSuccessContent() {
//   const searchParams = useSearchParams();
//   const orderNumber = searchParams.get('orderNumber') || 'RF-CONFIRMED';
//   const [orderData, setOrderData] = useState<any>(null);

//   useEffect(() => {
//     if (typeof window !== 'undefined') {
//       const stored = sessionStorage.getItem('last_order');
//       if (stored) {
//         try {
//           setOrderData(JSON.parse(stored));
//         } catch (e) {
//           console.error(e);
//         }
//       }
//     }
//   }, []);

//   const whatsAppMessage = orderData
//     ? `Hello! I just placed order *${orderNumber}* on your website for *${orderData.first_name} ${orderData.last_name}*. Total: $${Number(orderData.total).toFixed(2)}. Address: ${orderData.address}, ${orderData.city}. Please confirm dispatch! 🌸`
//     : `Hello! I just placed order *${orderNumber}* on your website. Please confirm dispatch! 🌸`;

//   const encodedWhatsAppUrl = `https://wa.me/96170000000?text=${encodeURIComponent(whatsAppMessage)}`;

//   return (
//     <div className="max-w-2xl mx-auto bg-white rounded-sm border border-[#E5E7EB] shadow-lg p-8 sm:p-12 text-center">
//       {/* Success Check Icon */}
//       <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-6">
//         <CheckCircle2 className="w-10 h-10" />
//       </div>

//       <span className="text-xs font-bold tracking-[0.25em] text-primary uppercase">
//         THANK YOU FOR YOUR ORDER
//       </span>

//       <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight mt-1 mb-2 font-serif">
//         Your Scarf Order is Confirmed
//       </h1>

//       <p className="text-sm text-stone-500 max-w-md mx-auto mb-6">
//         Order Reference:{' '}
//         <strong className="text-stone-900 font-mono tracking-wider">{orderNumber}</strong>
//       </p>

//       <div className="bg-[#FAF9F8] p-4 rounded-xs border border-[#E5E7EB] text-left text-xs text-stone-600 mb-8 space-y-2">
//         <div className="flex items-center gap-2 font-semibold text-stone-900">
//           <Truck className="w-4 h-4 text-primary" />
//           <span>Doorstep Delivery Dispatch: 24–48 Hours</span>
//         </div>
//         <p className="text-stone-500">
//           Our delivery agency will contact you on your mobile number prior to doorstep delivery. Payment is collected in Cash on Delivery.
//         </p>
//         {orderData && (
//           <div className="pt-2 border-t border-stone-200 text-stone-700">
//             <div><strong>Recipient:</strong> {orderData.first_name} {orderData.last_name}</div>
//             <div><strong>Address:</strong> {orderData.address}, {orderData.city} (Lebanon)</div>
//             <div>
//                 <strong>Total Amount:</strong> $
//                 {Number(
//                   orderData?.total_amount ??
//                   orderData?.totalAmount ??
//                   orderData?.total ??
//                   orderData?.amount ??
//                   0
//                 ).toFixed(2)} USD
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Action CTAs: Direct WhatsApp link with pre-filled message */}
//       <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
//         <a
//           href={encodedWhatsAppUrl}
//           target="_blank"
//           rel="noopener noreferrer"
//           className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xs bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold tracking-wider uppercase transition-colors shadow-sm"
//         >
//           <MessageCircle className="w-4 h-4 fill-white" />
//           <span>Contact via WhatsApp</span>
//         </a>

//         <Link
//           href="/"
//           className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xs bg-primary hover:bg-[#88795c] text-[#fefefb] text-xs font-bold tracking-wider uppercase transition-colors"
//         >
//           <span>Continue Shopping</span>
//           <ArrowRight className="w-4 h-4" />
//         </Link>
//       </div>
//     </div>
//   );
// }

// export default function CheckoutSuccessPage() {
//   return (
//     <>
//       <DeliveryTicker />
//       <Header />

//       <main className="min-h-[75vh] bg-[#FAF9F8] py-16 px-4 sm:px-6 lg:px-8">
//         <Suspense fallback={<div className="text-center py-24 text-stone-500 text-sm">Loading order confirmation...</div>}>
//           <CheckoutSuccessContent />
//         </Suspense>
//       </main>

//       <Footer />
//     </>
//   );
// }
