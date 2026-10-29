import React from 'react';
import DeliveryTicker from '@/components/layout/DeliveryTicker';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import LoginModal from '@/components/auth/LoginModal';
import CartDrawer from '@/components/cart/CartDrawer';
import WishlistDrawer from '@/components/wishlist/WishlistDrawer';

export const metadata = {
  title: 'Log in | Rosalie Foulard',
  description: 'Log in with your WhatsApp mobile number or email to manage your Rosalie Foulard orders and wishlist.',
};

export default function LoginPage() {
  return (
    <>
      <DeliveryTicker />
      <Header />

      <main className="min-h-[75vh] flex items-center justify-center bg-[#FAF9F8] py-16 px-4">
        <div className="w-full max-w-md bg-white border border-[#E5E7EB] shadow-lg rounded-sm p-2">
          <LoginModal isStandalonePage={true} />
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <WishlistDrawer />
    </>
  );
}
