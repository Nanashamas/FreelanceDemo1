'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import DeliveryTicker from '@/components/layout/DeliveryTicker';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { CheckCircle2, MessageCircle, ArrowRight, Truck } from 'lucide-react';

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('orderNumber') || 'RF-CONFIRMED';
  const [orderData, setOrderData] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('last_order');
      if (stored) {
        try {
          setOrderData(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const whatsAppMessage = orderData
    ? `Hello Rosalie Foulard! I just placed order *${orderNumber}* on your website for *${orderData.first_name} ${orderData.last_name}*. Total: $${Number(orderData.total).toFixed(2)}. Address: ${orderData.address}, ${orderData.city}. Please confirm dispatch! 🌸`
    : `Hello Rosalie Foulard! I just placed order *${orderNumber}* on your website. Please confirm dispatch! 🌸`;

  const encodedWhatsAppUrl = `https://wa.me/96170000000?text=${encodeURIComponent(whatsAppMessage)}`;

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-sm border border-[#E5E7EB] shadow-lg p-8 sm:p-12 text-center">
      {/* Success Check Icon */}
      <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <span className="text-xs font-bold tracking-[0.25em] text-[#7A4B63] uppercase">
        THANK YOU FOR YOUR ORDER
      </span>

      <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight mt-1 mb-2 font-serif">
        Your Scarf Order is Confirmed
      </h1>

      <p className="text-sm text-stone-500 max-w-md mx-auto mb-6">
        Order Reference:{' '}
        <strong className="text-stone-900 font-mono tracking-wider">{orderNumber}</strong>
      </p>

      <div className="bg-[#FAF9F8] p-4 rounded-xs border border-[#E5E7EB] text-left text-xs text-stone-600 mb-8 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-stone-900">
          <Truck className="w-4 h-4 text-[#7A4B63]" />
          <span>Doorstep Delivery Dispatch: 24–48 Hours</span>
        </div>
        <p className="text-stone-500">
          Our delivery agency will contact you on your mobile number prior to doorstep delivery. Payment is collected in Cash on Delivery.
        </p>
        {orderData && (
          <div className="pt-2 border-t border-stone-200 text-stone-700">
            <div><strong>Recipient:</strong> {orderData.first_name} {orderData.last_name}</div>
            <div><strong>Address:</strong> {orderData.address}, {orderData.city} (Lebanon)</div>
            <div>
                <strong>Total Amount:</strong> $
                {Number(
                  orderData?.total_amount ??
                  orderData?.totalAmount ??
                  orderData?.total ??
                  orderData?.amount ??
                  0
                ).toFixed(2)} USD
            </div>
          </div>
        )}
      </div>

      {/* Action CTAs: Direct WhatsApp link with pre-filled message */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <a
          href={encodedWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xs bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold tracking-wider uppercase transition-colors shadow-sm"
        >
          <MessageCircle className="w-4 h-4 fill-white" />
          <span>Contact via WhatsApp</span>
        </a>

        <Link
          href="/"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xs bg-[#7A4B63] hover:bg-[#5D3346] text-white text-xs font-bold tracking-wider uppercase transition-colors"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <>
      <DeliveryTicker />
      <Header />

      <main className="min-h-[75vh] bg-[#FAF9F8] py-16 px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-center py-24 text-stone-500 text-sm">Loading order confirmation...</div>}>
          <CheckoutSuccessContent />
        </Suspense>
      </main>

      <Footer />
    </>
  );
}
