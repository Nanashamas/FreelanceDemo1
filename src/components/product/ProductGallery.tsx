'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { ZoomIn, Eye } from 'lucide-react';

interface ProductGalleryProps {
  images: {
    flat: string;
    model: string;
    zoom?: string;
  };
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<'flat' | 'model'>('flat');
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const activeSrc = selectedImage === 'flat' ? images.flat : images.model;

  // Handle smooth hover zoom magnification
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Primary Display View with Hover Zoom */}
      <div
        ref={containerRef}
        onMouseEnter={() => setIsZooming(true)}
        onMouseLeave={() => setIsZooming(false)}
        onMouseMove={handleMouseMove}
        className="relative w-full aspect-square bg-[#FAF8F8] border border-[#EAE6DF] rounded-sm overflow-hidden select-none cursor-crosshair group"
      >
        {/* Main image */}
        <div
          className="relative w-full h-full transition-transform duration-200"
          style={
            isZooming
              ? {
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: 'scale(2.2)',
                }
              : undefined
          }
        >
          <Image
            src={activeSrc}
            alt={`${productName} view`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
            className={selectedImage === 'flat' ? 'object-contain p-4' : 'object-cover'}
          />
        </div>

        {/* Hover zoom indicator hint badge */}
        <div
          className={`absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-stone-700 text-[11px] px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1.5 transition-opacity pointer-events-none ${
            isZooming ? 'opacity-0' : 'opacity-80 group-hover:opacity-100'
          }`}
        >
          <ZoomIn className="w-3.5 h-3.5 text-[#7A4B63]" />
          <span>Hover to inspect silk weave</span>
        </div>
      </div>

      {/* Thumbnails Row (matching the screenshot thumbnail style) */}
      <div className="flex items-center gap-3">
        {/* Flat-lay thumbnail */}
        <button
          onClick={() => setSelectedImage('flat')}
          className={`relative w-20 h-20 bg-[#FAF8F8] border rounded-sm overflow-hidden transition-all ${
            selectedImage === 'flat'
              ? 'border-[#7A4B63] ring-1 ring-[#7A4B63]'
              : 'border-[#EAE6DF] hover:border-stone-400'
          }`}
          aria-label="View flat-lay"
        >
          <Image
            src={images.flat}
            alt={`${productName} flat`}
            fill
            sizes="80px"
            className="object-contain p-1"
          />
        </button>

        {/* Model Drape thumbnail */}
        {images.model && (
          <button
            onClick={() => setSelectedImage('model')}
            className={`relative w-20 h-20 bg-[#FAF8F8] border rounded-sm overflow-hidden transition-all ${
              selectedImage === 'model'
                ? 'border-[#7A4B63] ring-1 ring-[#7A4B63]'
                : 'border-[#EAE6DF] hover:border-stone-400'
            }`}
            aria-label="View model drape"
          >
            <Image
              src={images.model}
              alt={`${productName} model drape`}
              fill
              sizes="80px"
              className="object-cover"
            />
          </button>
        )}
      </div>
    </div>
  );
}
