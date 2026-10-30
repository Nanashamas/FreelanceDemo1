'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ArrowRight,
  LogOut,
  CheckCircle2,
  PackageCheck,
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useAuthStore } from '@/store/authStore';
import { PRODUCTS } from '@/data/products';
import { Product } from '@/types/product';
import { getProducts, supabase } from '@/lib/supabaseClient';
import MobileNavDrawer from './MobileNavDrawer';

export default function Header() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [catalog, setCatalog] = useState<Product[]>(PRODUCTS);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const accountDropdownRef = useRef<HTMLDivElement>(null);

  const { openCart, getItemCount: getCartCount } = useCartStore();
  const { openWishlist, getItemCount: getWishlistCount } = useWishlistStore();
  const { openAuth, user, setUser } = useAuthStore();

  useEffect(() => {
    setHasMounted(true);
    getProducts().then((res) => {
      if (res && res.length > 0) {
        setCatalog(res);
      }
    });
  }, []);

  // Live search filtering
  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const q = searchQuery.toLowerCase();
      const filtered = catalog
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.variants.some((v) => v.nameEn.toLowerCase().includes(q) || v.nameAr.includes(q))
        )
        .slice(0, 5);
      setSearchResults(filtered);
      setIsSearchOpen(true);
    } else {
      setSearchResults([]);
      setIsSearchOpen(false);
    }
  }, [searchQuery, catalog]);

  // Close search and account dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target as Node)
      ) {
        setIsAccountDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      setIsSearchOpen(false);
      router.push(`/products/${searchResults[0].slug}`);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setIsAccountDropdownOpen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#EAE6DF] transition-all">
        {/* Main top row: Logo, Search, User Cluster */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 md:h-24 gap-4">
            {/* Left: Mobile Menu Toggle & Brand Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 -ml-2 text-stone-700 hover:text-[#7A4B63] lg:hidden rounded-md focus:outline-none"
                aria-label="Open mobile menu"
              >
                <Menu className="w-6 h-6" />
              </button>

              <Link href="/" className="group flex flex-col items-start select-none">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full border border-[#7A4B63] flex items-center justify-center text-[#7A4B63] font-serif font-bold text-base leading-none group-hover:bg-[#7A4B63] group-hover:text-white transition-all">
                    R
                  </div>
                  <span className="font-serif tracking-[0.22em] text-2xl md:text-3xl font-light text-[#1A1A1A] group-hover:text-[#7A4B63] transition-colors">
                    ROSALIE
                  </span>
                </div>
                <span className="text-[10px] md:text-[11px] text-stone-500 tracking-[0.25em] uppercase font-sans pl-9 -mt-1 group-hover:text-[#7A4B63] transition-colors">
                  Stories Woven in Silk.
                </span>
              </Link>
            </div>

            {/* Center: Search Bar with embedded button */}
            <div ref={searchContainerRef} className="relative hidden md:flex flex-1 max-w-lg mx-6">
              <form onSubmit={handleSearchSubmit} className="relative w-full flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.trim().length > 1 && setIsSearchOpen(true)}
                  placeholder="Search product..."
                  className="w-full bg-[#FAF8F8] border border-[#EAE6DF] focus:border-[#7A4B63] rounded-sm py-2.5 pl-4 pr-12 text-sm text-[#1A1A1A] placeholder-stone-400 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="absolute right-0 top-0 bottom-0 px-4 bg-[#7A4B63] hover:bg-[#5D3346] text-white flex items-center justify-center transition-colors rounded-r-sm cursor-pointer"
                  aria-label="Search button"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {/* Instant Search Dropdown Results */}
              {isSearchOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-md shadow-2xl border border-[#EAE6DF] overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    <div className="divide-y divide-stone-100">
                      <div className="px-4 py-2 bg-[#FAF8F8] text-[11px] font-semibold text-stone-500 uppercase tracking-wider flex justify-between">
                        <span>Matching Silk Foulards</span>
                        <span>{searchResults.length} results</span>
                      </div>
                      {searchResults.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={() => setIsSearchOpen(false)}
                          className="flex items-center gap-3.5 p-3 hover:bg-[#FAF8F8] transition-colors group"
                        >
                          <div className="relative w-12 h-12 rounded bg-stone-100 overflow-hidden shrink-0 border border-stone-200">
                            <Image
                              src={product.images.flat}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-stone-900 group-hover:text-[#7A4B63] truncate">
                              {product.name}
                            </h4>
                            <p className="text-xs text-stone-500">
                              {product.dimensions} - {product.composition}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-semibold text-[#1A1A1A]">
                              ${product.price.toFixed(2)}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#7A4B63] ml-auto mt-1 transition-transform group-hover:translate-x-1" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 text-center text-sm text-stone-500">
                      No foulards matching &ldquo;{searchQuery}&rdquo;. Try &ldquo;Phoenix&rdquo; or &ldquo;Jouri&rdquo;.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Actions Cluster (Profile, Wishlist, Cart) */}
            <div className="flex items-center gap-3 md:gap-5">
              {/* Profile icon with interactive account dropdown */}
              <div className="relative" ref={accountDropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    if (user) {
                      setIsAccountDropdownOpen((prev) => !prev);
                    } else {
                      openAuth();
                    }
                  }}
                  className="relative p-2 text-stone-700 hover:text-[#7A4B63] transition-colors group cursor-pointer focus:outline-none"
                  aria-label="User Account"
                  title={user ? `Signed in as ${user.email || user.name || 'User'}` : 'Sign in'}
                >
                  <User className="w-5 h-5 stroke-[1.8]" />
                  {hasMounted && user && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
                  )}
                </button>

                {/* Account details modal/dropdown */}
                {hasMounted && user && isAccountDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-2xl border border-[#EAE6DF] p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="pb-3 border-b border-stone-100">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Signed In</span>
                      </div>
                      <p className="text-xs font-medium text-stone-900 truncate" title={user.email || ''}>
                        {user.email || 'Client Account'}
                      </p>
                    </div>

                    {/* <div className="py-2 space-y-1">
                      <Link
                        href="/#faq"
                        onClick={() => setIsAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 text-xs text-stone-700 hover:text-[#7A4B63] hover:bg-[#FAF8F8] rounded transition-colors"
                      >
                        <PackageCheck className="w-4 h-4 text-stone-400" />
                        <span>Shipping & Delivery Policy</span>
                      </Link>
                    </div> */}

                    <div className="pt-2 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Wishlist icon with badge counter */}
              <button
                onClick={openWishlist}
                className="relative p-2 text-stone-700 hover:text-[#7A4B63] transition-colors group cursor-pointer"
                aria-label="Wishlist"
                title="View Saved Scarves"
              >
                <Heart className="w-5 h-5 stroke-[1.8]" />
                <span className="absolute top-0 right-0 min-w-4 h-4 px-1 rounded-full bg-[#7A4B63] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  {hasMounted ? getWishlistCount() : 0}
                </span>
              </button>

              {/* Cart Bag icon with live counter */}
              <button
                onClick={openCart}
                className="relative p-2 text-stone-700 hover:text-[#7A4B63] transition-colors group cursor-pointer"
                aria-label="Shopping Cart"
                title="View Bag"
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
                <span className="absolute top-0 right-0 min-w-4 h-4 px-1 rounded-full bg-[#7A4B63] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  {hasMounted ? getCartCount() : 0}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar row */}
          <div className="md:hidden pb-3">
            <form onSubmit={handleSearchSubmit} className="relative w-full flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search product..."
                className="w-full bg-[#FAF8F8] border border-[#EAE6DF] focus:border-[#7A4B63] rounded-sm py-2 pl-3 pr-10 text-xs text-[#1A1A1A] placeholder-stone-400 focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-0 top-0 bottom-0 px-3 bg-[#7A4B63] text-white flex items-center justify-center rounded-r-sm cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Navigation Bar: HOME, OUR SCARVES, ABOUT  */}
        <nav className="border-t border-[#EAE6DF]/60 bg-white/70">
          <div className="max-w-7xl mx-auto px-4">
            <ul className="flex items-center justify-center gap-8 md:gap-14 py-3 text-xs md:text-sm font-medium tracking-[0.15em] text-[#222222]">
              <li>
                <Link
                  href="/"
                  className="relative py-1 hover:text-[#7A4B63] transition-colors after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-[2px] after:bg-[#7A4B63] after:transition-all after:duration-300"
                >
                  HOME
                </Link>
              </li>
              <li>
                <Link
                  href="/#our-scarves"
                  className="relative py-1 hover:text-[#7A4B63] transition-colors after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-[2px] after:bg-[#7A4B63] after:transition-all after:duration-300"
                >
                  OUR SCARVES
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className="relative py-1 hover:text-[#7A4B63] transition-colors after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-[2px] after:bg-[#7A4B63] after:transition-all after:duration-300"
                >
                  ABOUT 
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {/* Responsive Mobile Drawer */}
      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
}