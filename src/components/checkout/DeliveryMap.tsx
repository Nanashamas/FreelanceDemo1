'use client';

import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Zap, Check } from 'lucide-react';

// Custom sleek plum pin icon for Leaflet
const createPlumIcon = () => {
  return L.divIcon({
    className: 'custom-pin-marker',
    html: `
      <div style="
        background: #a29376;
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid #ffffff;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      ">
        <div style="
          width: 10px;
          height: 10px;
          background: #ffffff;
          border-radius: 50%;
          transform: rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  });
};

interface DeliveryMapProps {
  lat: number | null;
  lng: number | null;
  onLocationChange: (lat: number, lng: number) => void;
  googleMapsLink: string;
  onGoogleMapsLinkChange: (link: string) => void;
}

export default function DeliveryMap({
  lat,
  lng,
  onLocationChange,
  googleMapsLink,
  onGoogleMapsLinkChange,
}: DeliveryMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerInstanceRef = useRef<L.Marker | null>(null);

  const [locating, setLocating] = useState(false);
  const [locatedSuccess, setLocatedSuccess] = useState(false);

  const defaultPos: [number, number] = [33.8938, 35.5018]; // Beirut
  const currentPos: [number, number] = lat && lng ? [lat, lng] : defaultPos;

  // 1. إنشاء الخريطة والتحكم في دورة حياتها بأمان تام
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // منع إعادة إنشاء خريطة ثانية فوق نفس الحاوية
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: currentPos,
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    const pinIcon = createPlumIcon();
    const marker = L.marker(currentPos, { icon: pinIcon }).addTo(map);

    markerInstanceRef.current = marker;
    mapInstanceRef.current = map;

    // التقاط إحداثيات النقر على الخريطة
    map.on('click', (e: L.LeafletMouseEvent) => {
      onLocationChange(e.latlng.lat, e.latlng.lng);
    });

    // تصحيح الأبعاد بعد الرندر
    setTimeout(() => {
      map.invalidateSize();
    }, 100);

    // تنظيف الخريطة فور مغادرة الصفحة أو إعادة التحميل (يمنع reuse container error تماماً)
    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerInstanceRef.current = null;
    };
  }, []);

  // 2. تحديث موقع الماركر والكاميرا عند تغير الإحداثيات
  useEffect(() => {
    if (!mapInstanceRef.current || !markerInstanceRef.current) return;

    if (lat && lng) {
      markerInstanceRef.current.setLatLng([lat, lng]);
      mapInstanceRef.current.setView([lat, lng], mapInstanceRef.current.getZoom(), {
        animate: true,
      });
    }
  }, [lat, lng]);

  // استخدام GPS المتصفح
  const handleSetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        onLocationChange(latitude, longitude);
        setLocating(false);
        setLocatedSuccess(true);
        setTimeout(() => setLocatedSuccess(false), 2500);
      },
      (error) => {
        console.warn('Geolocation error:', error.message);
        onLocationChange(33.8938, 35.5018);
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  // معالجة رابط خرائط جوجل المباشر
  const handleLocateFromLink = () => {
    if (!googleMapsLink.trim()) return;

    const match =
      googleMapsLink.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
      googleMapsLink.match(/q=(-?\d+\.\d+),(-?\d+\.\d+)/) ||
      googleMapsLink.match(/(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)/);

    if (match) {
      const parsedLat = parseFloat(match[1]);
      const parsedLng = parseFloat(match[2]);
      if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
        onLocationChange(parsedLat, parsedLng);
        setLocatedSuccess(true);
        setTimeout(() => setLocatedSuccess(false), 2000);
        return;
      }
    }

    alert('Location link received. Delivery driver will use your direct link for pinpoint routing.');
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs text-stone-600 font-medium">
        Delivery location
      </label>

      {/* Map Container Box */}
      <div className="relative w-full h-[220px] rounded-xs border border-[#E5E7EB] overflow-hidden bg-stone-100 z-0">
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Floating action overlay */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-3 z-[400]">
          <div className="bg-white/95 backdrop-blur-xs px-4 py-2.5 rounded-sm shadow-md border border-[#E5E7EB] text-center pointer-events-auto space-y-2 max-w-xs">
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-800 font-medium">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>For faster delivery, set your location on the map.</span>
            </div>

            <button
              type="button"
              onClick={handleSetCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xs bg-primary hover:bg-[#88795c] text-[#fefefb] text-xs font-bold tracking-wider uppercase transition-colors shadow-xs"
            >
              {locatedSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>LOCATION PINNED!</span>
                </>
              ) : (
                <>
                  <MapPin className="w-3.5 h-3.5 fill-white" />
                  <span>{locating ? 'LOCATING...' : 'SET LOCATION'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Coordinates indicator */}
        {lat && lng && (
          <div className="absolute bottom-2 right-2 z-[400] bg-white/90 text-[10px] font-mono px-2 py-0.5 rounded border border-stone-300 text-stone-700 pointer-events-none">
            {lat.toFixed(4)}, {lng.toFixed(4)}
          </div>
        )}
      </div>

      {/* Manual Fallback Input */}
      <div className="flex rounded-xs border border-[#E5E7EB] overflow-hidden focus-within:border-primary transition-colors">
        <input
          type="text"
          value={googleMapsLink}
          onChange={(e) => onGoogleMapsLinkChange(e.target.value)}
          placeholder="Or paste a Google Maps link"
          className="flex-1 bg-white px-3 py-2.5 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleLocateFromLink}
          className="px-5 py-2.5 bg-[#9E7B8C] hover:bg-[#8E6B7C] active:bg-primary text-[#fefefb] text-xs font-bold tracking-wider uppercase transition-colors"
        >
          LOCATE
        </button>
      </div>
    </div>
  );
}
