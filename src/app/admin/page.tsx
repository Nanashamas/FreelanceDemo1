'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase, isSupabaseConfigured, uploadProductImage } from '@/lib/supabaseClient';
import { PRODUCTS } from '@/data/products';
import { Product } from '@/types/product';
import DeliveryTicker from '@/components/layout/DeliveryTicker';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Package,
  Layers,
  ArrowLeft,
  Sparkles,
  Lock,
  Eye,
} from 'lucide-react';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [authError, setAuthError] = useState('');

  // Product Form state
  const [name, setName] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [slug, setSlug] = useState('');
  const [price, setPrice] = useState('55.00');
  const [originalPrice, setOriginalPrice] = useState('75.00');
  const [dimensions, setDimensions] = useState('145 cm');
  const [origin, setOrigin] = useState('Made in Turkey');
  const [composition, setComposition] = useState('Pure Silk 100%');
  const [description, setDescription] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [inventory, setInventory] = useState('15');
  const [category, setCategory] = useState<'classic' | 'floral' | 'artisan' | 'heritage'>('classic');
  const [featured, setFeatured] = useState(false);
  const [newArrival, setNewArrival] = useState(true);

  // Images state
  const [flatImageUrl, setFlatImageUrl] = useState('');
  const [modelImageUrl, setModelImageUrl] = useState('');
  const [uploadingFlat, setUploadingFlat] = useState(false);
  const [uploadingModel, setUploadingModel] = useState(false);

  // Status
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Existing Products List
  const [productList, setProductList] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });
        if (data && data.length > 0) {
          const mapped = data.map((d: any) => ({
            id: d.id,
            slug: d.slug,
            name: d.name,
            nameAr: d.name_ar,
            price: Number(d.price),
            originalPrice: d.original_price ? Number(d.original_price) : undefined,
            dimensions: d.dimensions || '145 cm',
            origin: d.origin || 'Made in Turkey',
            composition: d.composition || 'Pure Silk 100%',
            description: d.description || '',
            inStock: d.in_stock ?? true,
            inventory: Number(d.inventory ?? 10),
            images: typeof d.images === 'string' ? JSON.parse(d.images) : d.images,
            variants: typeof d.variants === 'string' ? JSON.parse(d.variants) : d.variants || [],
            careInstructions: [],
            rating: Number(d.rating || 5.0),
            reviewsCount: Number(d.reviews_count || 10),
          }));
          setProductList(mapped);
          setLoadingProducts(false);
          return;
        }
      } catch (e) {
        console.error(e);
      }
    }
    setProductList(PRODUCTS);
    setLoadingProducts(false);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPin === 'rosalie2026' || adminPin === 'admin' || adminPin === '1234') {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Incorrect security key. Default demo key: rosalie2026');
    }
  };

  // Image upload handlers
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'flat' | 'model') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'flat') setUploadingFlat(true);
    else setUploadingModel(true);

    try {
      const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
      const url = await uploadProductImage(file, fileName);

      if (url) {
        if (type === 'flat') setFlatImageUrl(url);
        else setModelImageUrl(url);
        setStatusMessage({ type: 'success', text: `Uploaded ${file.name} to Supabase Storage!` });
      } else {
        // Fallback demo local object URL if bucket not yet created
        const localUrl = URL.createObjectURL(file);
        if (type === 'flat') setFlatImageUrl(localUrl);
        else setModelImageUrl(localUrl);
        setStatusMessage({
          type: 'success',
          text: `Preview image selected (Note: Ensure Supabase bucket 'product-images' exists for persistent public hosting).`,
        });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Upload failed' });
    } finally {
      if (type === 'flat') setUploadingFlat(false);
      else setUploadingModel(false);
    }
  };

  // Create product submission
  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);

    const generatedSlug = slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const newProductPayload = {
      slug: generatedSlug,
      name: name.trim(),
      name_ar: nameAr.trim() || null,
      price: parseFloat(price),
      original_price: originalPrice ? parseFloat(originalPrice) : null,
      dimensions,
      origin,
      composition,
      description: description.trim() || 'Exquisite 100% Turkish Bursa silk foulard with hand-rolled hems.',
      description_ar: descriptionAr.trim() || null,
      in_stock: parseInt(inventory, 10) > 0,
      inventory: parseInt(inventory, 10) || 10,
      images: {
        flat: flatImageUrl || '/images/products/phoenix-flat.webp',
        model: modelImageUrl || '/images/products/phoenix-model.webp',
        zoom: modelImageUrl || flatImageUrl || '/images/products/phoenix-flat.webp',
      },
      variants: [
        {
          id: `${generatedSlug}-std`,
          nameEn: 'Standard Edition',
          nameAr: 'النسخة القياسية',
          colorCode: '#7A4B63',
          stock: parseInt(inventory, 10) || 10,
        },
      ],
      care_instructions: [
        '100% Pure Mulberry Silk',
        'Hand-rolled hem',
        'Dry clean or delicate cold hand wash with silk detergent',
      ],
      category,
      featured,
      new_arrival: newArrival,
      hot_sale: false,
      rating: 5.0,
      reviews_count: 1,
    };

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('products').insert([newProductPayload]);
        if (error) {
          throw error;
        }
        setStatusMessage({
          type: 'success',
          text: `Product "${name}" has been published to Supabase and is now live on the storefront!`,
        });
        resetForm();
        fetchProducts();
      } catch (err: any) {
        setStatusMessage({
          type: 'error',
          text: `Database error: ${err.message}. Make sure the 'products' table exists in Supabase.`,
        });
      }
    } else {
      setStatusMessage({
        type: 'success',
        text: `Product "${name}" prepared! (Connect Supabase credentials in .env.local to persist directly to cloud database).`,
      });
    }

    setSubmitting(false);
  };

  const resetForm = () => {
    setName('');
    setNameAr('');
    setSlug('');
    setPrice('55.00');
    setOriginalPrice('75.00');
    setDescription('');
    setDescriptionAr('');
    setFlatImageUrl('');
    setModelImageUrl('');
  };

  return (
    <>
      <DeliveryTicker />
      <Header />

      <main className="min-h-screen bg-[#FAF9F8] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#E5E7EB] pb-6 gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#7A4B63]">
                <Sparkles className="w-4 h-4" />
                <span>Boutique Catalog Manager</span>
              </div>
              <h1 className="text-3xl font-bold font-serif text-stone-900 mt-1">
                Rosalie Foulard Admin
              </h1>
              <p className="text-xs text-stone-500 mt-1">
                Upload silk foulard collections, update live inventory, and manage product listings.
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-[#7A4B63] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Storefront</span>
            </Link>
          </div>

          {!isAuthenticated ? (
            /* PIN / Password Auth Gate */
            <div className="max-w-md mx-auto bg-white p-8 rounded-sm border border-[#E5E7EB] shadow-md">
              <div className="w-12 h-12 rounded-full bg-[#FAF5F7] text-[#7A4B63] flex items-center justify-center mx-auto mb-4">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-center text-stone-900 font-serif mb-2">
                Admin Authentication
              </h2>
              <p className="text-xs text-center text-stone-500 mb-6">
                Enter your administrative key to manage products and store settings.
              </p>

              {authError && (
                <div className="p-3 mb-4 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Security Passcode / PIN
                  </label>
                  <input
                    type="password"
                    value={adminPin}
                    onChange={(e) => setAdminPin(e.target.value)}
                    placeholder="Enter passcode (default: rosalie2026)"
                    className="w-full px-3 py-2.5 text-sm border border-[#E5E7EB] rounded focus:outline-none focus:border-[#7A4B63]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#7A4B63] hover:bg-[#5D3346] text-white text-xs font-bold uppercase tracking-wider rounded transition-colors"
                >
                  Unlock Admin Portal
                </button>
              </form>
            </div>
          ) : (
            /* Authenticated Admin View */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Product Creation Form (7 cols) */}
              <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-sm border border-[#E5E7EB] shadow-sm">
                <h2 className="text-xl font-bold font-serif text-stone-900 mb-1 flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-[#7A4B63]" />
                  <span>Add New Silk Foulard</span>
                </h2>
                <p className="text-xs text-stone-500 mb-6">
                  Fill in the details to immediately publish a new scarf to the website.
                </p>

                {statusMessage && (
                  <div
                    className={`p-4 mb-6 rounded text-xs flex items-center gap-2.5 ${
                      statusMessage.type === 'success'
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border border-rose-200 text-rose-800'
                    }`}
                  >
                    {statusMessage.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                    )}
                    <span>{statusMessage.text}</span>
                  </div>
                )}

                <form onSubmit={handleSubmitProduct} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Title (English) *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (!slug) {
                            setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                          }
                        }}
                        placeholder="e.g. Royal Ottoman Silk"
                        className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded focus:outline-none focus:border-[#7A4B63]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Title (Arabic)
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={nameAr}
                        onChange={(e) => setNameAr(e.target.value)}
                        placeholder="e.g. فولار الحرير العثماني"
                        className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded focus:outline-none focus:border-[#7A4B63]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Price (USD) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded focus:outline-none focus:border-[#7A4B63]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Compare Price ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={originalPrice}
                        onChange={(e) => setOriginalPrice(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded focus:outline-none focus:border-[#7A4B63]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Inventory Count *
                      </label>
                      <input
                        type="number"
                        value={inventory}
                        onChange={(e) => setInventory(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded focus:outline-none focus:border-[#7A4B63]"
                        required
                      />
                    </div>
                  </div>

                  {/* Image Uploads */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {/* Flat Product Photo */}
                    <div className="border border-dashed border-[#E5E7EB] p-4 rounded bg-[#FAF9F8] text-center">
                      <span className="block text-xs font-bold text-stone-700 uppercase mb-2">
                        Flat Lay Photo
                      </span>
                      {flatImageUrl ? (
                        <div className="relative w-24 h-24 mx-auto mb-2 border border-stone-200 rounded overflow-hidden">
                          <Image src={flatImageUrl} alt="Flat preview" fill className="object-cover" />
                        </div>
                      ) : (
                        <UploadCloud className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                      )}
                      <label className="inline-block px-3 py-1.5 bg-white border border-[#E5E7EB] hover:border-[#7A4B63] text-stone-700 text-[11px] font-semibold rounded cursor-pointer transition-colors">
                        {uploadingFlat ? 'Uploading...' : 'Choose File'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUpload(e, 'flat')}
                          className="hidden"
                          disabled={uploadingFlat}
                        />
                      </label>
                    </div>

                    {/* Editorial Model Photo */}
                    <div className="border border-dashed border-[#E5E7EB] p-4 rounded bg-[#FAF9F8] text-center">
                      <span className="block text-xs font-bold text-stone-700 uppercase mb-2">
                        Model / Editorial Photo
                      </span>
                      {modelImageUrl ? (
                        <div className="relative w-24 h-24 mx-auto mb-2 border border-stone-200 rounded overflow-hidden">
                          <Image src={modelImageUrl} alt="Model preview" fill className="object-cover" />
                        </div>
                      ) : (
                        <UploadCloud className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                      )}
                      <label className="inline-block px-3 py-1.5 bg-white border border-[#E5E7EB] hover:border-[#7A4B63] text-stone-700 text-[11px] font-semibold rounded cursor-pointer transition-colors">
                        {uploadingModel ? 'Uploading...' : 'Choose File'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUpload(e, 'model')}
                          className="hidden"
                          disabled={uploadingModel}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                      Description (English)
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Hand-woven Bursa mulberry silk with double-sided luminous luster."
                      className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded focus:outline-none focus:border-[#7A4B63]"
                    />
                  </div>

                  <div className="flex items-center gap-6 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-stone-700">
                      <input
                        type="checkbox"
                        checked={newArrival}
                        onChange={(e) => setNewArrival(e.target.checked)}
                        className="rounded accent-[#7A4B63]"
                      />
                      <span>Mark as "New Arrival"</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-stone-700">
                      <input
                        type="checkbox"
                        checked={featured}
                        onChange={(e) => setFeatured(e.target.checked)}
                        className="rounded accent-[#7A4B63]"
                      />
                      <span>Feature on Homepage</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-[#7A4B63] hover:bg-[#5D3346] text-white text-xs font-bold uppercase tracking-widest rounded shadow-sm transition-colors disabled:opacity-50 mt-4"
                  >
                    {submitting ? 'Saving to Database...' : 'PUBLISH PRODUCT TO STORE'}
                  </button>
                </form>
              </div>

              {/* Live Inventory Overview (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white p-6 rounded-sm border border-[#E5E7EB] shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold font-serif text-stone-900 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#7A4B63]" />
                      <span>Live Inventory ({productList.length})</span>
                    </h3>
                    <button
                      onClick={fetchProducts}
                      className="text-[11px] font-semibold text-[#7A4B63] hover:underline"
                    >
                      Refresh
                    </button>
                  </div>

                  {loadingProducts ? (
                    <div className="text-xs text-stone-500 py-6 text-center">Loading catalogue...</div>
                  ) : (
                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                      {productList.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center gap-3 p-2.5 rounded border border-[#E5E7EB] hover:border-[#7A4B63] transition-colors bg-white"
                        >
                          <div className="relative w-12 h-12 bg-stone-100 rounded overflow-hidden shrink-0">
                            {p.images.flat ? (
                              <Image src={p.images.flat} alt={p.name} fill className="object-cover" />
                            ) : (
                              <Package className="w-5 h-5 text-stone-400 m-auto" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-stone-900 truncate">{p.name}</h4>
                            <div className="flex items-center gap-2 text-[11px] text-stone-500 mt-0.5">
                              <span className="font-semibold text-[#7A4B63]">${p.price.toFixed(2)}</span>
                              <span>•</span>
                              <span>Stock: {p.inventory}</span>
                            </div>
                          </div>
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            className="p-1.5 text-stone-400 hover:text-[#7A4B63] rounded hover:bg-stone-50"
                            title="View on store"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
