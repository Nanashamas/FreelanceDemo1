-- ==============================================================================
-- RAHIK SILK — SUPABASE PRODUCTION DATABASE SCHEMA & SEED DATA
-- Run this in your Supabase Project -> SQL Editor
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_ar TEXT,
  price NUMERIC(10, 2) NOT NULL,
  original_price NUMERIC(10, 2),
  dimensions TEXT DEFAULT '',
  origin TEXT DEFAULT 'Made in Turkey',
  composition TEXT DEFAULT 'Pure 100%',
  description TEXT NOT NULL,
  description_ar TEXT,
  in_stock BOOLEAN DEFAULT true,
  inventory INTEGER DEFAULT 10,
  images JSONB NOT NULL DEFAULT '{"flat": "", "model": ""}'::jsonb,
  variants JSONB NOT NULL DEFAULT '[]'::jsonb,
  care_instructions JSONB DEFAULT '["100% Pure Mulberry", "Hand-rolled hem", "Dry clean recommended"]'::jsonb,
  category TEXT DEFAULT 'classic',
  featured BOOLEAN DEFAULT false,
  new_arrival BOOLEAN DEFAULT false,
  hot_sale BOOLEAN DEFAULT false,
  rating NUMERIC(3, 2) DEFAULT 4.9,
  reviews_count INTEGER DEFAULT 25,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

-- 2. ORDERS TABLE (Matching exact Rahik Silk checkout specifications)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE DEFAULT ('RF-' || UPPER(SUBSTRING(gen_random_uuid()::text FROM 1 FOR 8))),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  address TEXT NOT NULL,
  apartment TEXT,
  city TEXT NOT NULL,
  country TEXT DEFAULT 'LB',
  phone TEXT NOT NULL,
  map_lat NUMERIC(10, 7),
  map_lng NUMERIC(10, 7),
  google_maps_link TEXT,
  order_note TEXT,
  subtotal NUMERIC(10, 2) NOT NULL,
  shipping_cost NUMERIC(10, 2) DEFAULT 5.0,
  discount_amount NUMERIC(10, 2) DEFAULT 0.0,
  discount_code TEXT,
  total NUMERIC(10, 2) NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  payment_method TEXT DEFAULT 'cash_on_delivery',
  status TEXT DEFAULT 'pending', -- pending, confirmed, dispatched, delivered, cancelled
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- 3. DISCOUNT CODES TABLE
CREATE TABLE IF NOT EXISTS public.discount_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  discount_type TEXT NOT NULL DEFAULT 'fixed', -- 'fixed' or 'percent'
  value NUMERIC(10, 2) NOT NULL,
  min_order NUMERIC(10, 2) DEFAULT 0,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

INSERT INTO public.discount_codes (code, discount_type, value, min_order, active)
VALUES
  ('ROSALIE10', 'percent', 10, 50, true),
  ('SILK15', 'fixed', 15, 100, true),
  ('FREESHIP', 'fixed', 5, 0, true)
ON CONFLICT (code) DO NOTHING;

-- 4. INVENTORY DECREMENT TRIGGER FUNCTION
CREATE OR REPLACE FUNCTION public.decrease_product_inventory_on_order()
RETURNS TRIGGER AS $$
DECLARE
  item JSONB;
  prod_id TEXT;
  prod_slug TEXT;
  item_qty INTEGER;
BEGIN
  -- Loop through each ordered item in the JSON array
  FOR item IN SELECT * FROM jsonb_array_elements(NEW.items)
  LOOP
    prod_id := item->'product'->>'id';
    prod_slug := item->'product'->>'slug';
    item_qty := COALESCE((item->>'quantity')::integer, 1);

    IF prod_id IS NOT NULL THEN
      -- Try matching by ID (if UUID) or by slug
      UPDATE public.products
      SET 
        inventory = GREATEST(0, inventory - item_qty),
        in_stock = (inventory - item_qty > 0)
      WHERE id::text = prod_id OR slug = prod_slug;
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_decrease_inventory_after_order ON public.orders;
CREATE TRIGGER trg_decrease_inventory_after_order
AFTER INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.decrease_product_inventory_on_order();

-- 5. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discount_codes ENABLE ROW LEVEL SECURITY;

-- Products Policies: Public read, Authenticated write
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products" 
  ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated can insert products" ON public.products;
CREATE POLICY "Authenticated can insert products" 
  ON public.products FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can update products" ON public.products;
CREATE POLICY "Authenticated can update products" 
  ON public.products FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated can delete products" ON public.products;
CREATE POLICY "Authenticated can delete products" 
  ON public.products FOR DELETE TO authenticated USING (true);

-- Orders Policies: Public can insert orders, Authenticated can view & update
DROP POLICY IF EXISTS "Public can place orders" ON public.orders;
CREATE POLICY "Public can place orders" 
  ON public.orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can view orders" ON public.orders;
CREATE POLICY "Authenticated can view orders" 
  ON public.orders FOR SELECT TO authenticated USING (true);

-- Discount Codes Policies: Public read
DROP POLICY IF EXISTS "Public can validate discount codes" ON public.discount_codes;
CREATE POLICY "Public can validate discount codes" 
  ON public.discount_codes FOR SELECT USING (active = true);

-- 6. STORAGE BUCKET CONFIGURATION FOR PRODUCT IMAGES
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
  ON storage.objects FOR SELECT USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Authenticated can upload product images" ON storage.objects;
CREATE POLICY "Authenticated can upload product images"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Authenticated can update product images" ON storage.objects;
CREATE POLICY "Authenticated can update product images"
  ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Authenticated can delete product images" ON storage.objects;
CREATE POLICY "Authenticated can delete product images"
  ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'product-images');

-- 7. INITIAL SEED CATALOG (10 Authentic Rahik Silk)
INSERT INTO public.products (
  slug, name, name_ar, price, dimensions, origin, composition, description, description_ar, in_stock, inventory, images, variants, category, featured, new_arrival, hot_sale, rating, reviews_count
) VALUES
-- (
--   'phoenix', 'Phoenix', 'فينيكس', 55.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'An ethereal expression of flight and elegance with muted cerulean, warm apricot gold, and blush beige on luminous ivory canvas.',
--   'تعبير أثيري عن النعومة والأناقة على حرير طبيعي نقي 100%.', true, 2,
--   '{"flat": "/images/products/phoenix-pdp-flat.webp", "model": "/images/products/model-beige-blue.jpg", "zoom": "/images/products/model-beige-blue.jpg"}'::jsonb,
--   '[
--     {"id": "var-beige-blue", "nameEn": "BEIGE BLUE", "nameAr": "بيج أزرق", "colorCode": "#D8C2B0", "stock": 2},
--     {"id": "var-black-pastel-aqua", "nameEn": "BLACK PASTEL AQUA", "nameAr": "اسود باستيل اكوا", "colorCode": "#233038", "stock": 0},
--     {"id": "var-black-gold", "nameEn": "BLACK GOLD", "nameAr": "اسود غولد", "colorCode": "#1A1815", "stock": 4},
--     {"id": "var-white-rose-gold", "nameEn": "WHITE ROSE GOLD", "nameAr": "ابيض روز غولد", "colorCode": "#F4ECE4", "stock": 5},
--     {"id": "var-beige-pastel", "nameEn": "BEIGE PASTEL", "nameAr": "بيج باستيل", "colorCode": "#E6DDD4", "stock": 3},
--     {"id": "var-beige-brown", "nameEn": "BEIGE BROWN", "nameAr": "بيج بني", "colorCode": "#8C6C58", "stock": 3}
--   ]'::jsonb,
--   'artisan', true, false, false, 4.9, 38
-- ),
-- (
--   'golden-garden', 'Golden Garden', 'الحديقة الذهبية', 55.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'A striking contrast of opulent midnight noir with luminous antique botanical lilies and French lace detailing.',
--   'تباين أخاذ بين سواد الليل الفاخر وزنابق نباتية كلاسيكية مع دانتيل فرنسي رقيق.', true, 9,
--   '{"flat": "/images/products/golden-garden-flat.webp", "model": "/images/products/golden-garden-model.webp", "zoom": "/images/products/golden-garden-model.webp"}'::jsonb,
--   '[
--     {"id": "gg-noir-gold", "nameEn": "NOIR GOLD", "nameAr": "أسود ذهبي", "colorCode": "#1F1E1B", "stock": 5},
--     {"id": "gg-ivory-cream", "nameEn": "IVORY CREAM", "nameAr": "عاجي كريمي", "colorCode": "#F6F2EA", "stock": 4}
--   ]'::jsonb,
--   'floral', true, false, true, 5.0, 42
-- ),
-- (
--   'digital-painting-midnight-bloom', 'Digital Painting-Midnight Bloom', 'ميدنايت بلوم', 55.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'Cascading deep teal and sapphire roses blooming against a crisp, pearl ground.',
--   'لوحة فنية تنبض بالحياة تجسد ورود التيل والياقوت الأزرق المتفتحة.', true, 7,
--   '{"flat": "/images/products/midnight-bloom-flat.webp", "model": "/images/products/model-turquoise.jpg", "zoom": "/images/products/model-turquoise.jpg"}'::jsonb,
--   '[
--     {"id": "mb-teal-sapphire", "nameEn": "TEAL SAPPHIRE", "nameAr": "تيل ياقوتي", "colorCode": "#1B4D58", "stock": 4},
--     {"id": "mb-deep-plum", "nameEn": "DEEP PLUM", "nameAr": "برغندي عميق", "colorCode": "#5D2E46", "stock": 3}
--   ]'::jsonb,
--   'artisan', true, false, false, 4.8, 29
-- ),
-- (
--   'jouri', 'Jouri', 'جوري', 55.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'Classic damask roses framed within geometric borders in a nostalgic seafoam teal on warm champagne.',
--   'ورود الجوري الدمشقية محاطة بإطارات هندسية بلون التيل المائي.', true, 11,
--   '{"flat": "/images/products/jouri-flat.webp", "model": "/images/products/model-turquoise.jpg", "zoom": "/images/products/model-turquoise.jpg"}'::jsonb,
--   '[
--     {"id": "jr-seafoam", "nameEn": "SEAFOAM TEAL", "nameAr": "أكوا بحري", "colorCode": "#4E8088", "stock": 7},
--     {"id": "jr-blush-rose", "nameEn": "BLUSH ROSE", "nameAr": "وردي ناعم", "colorCode": "#D99B9B", "stock": 4}
--   ]'::jsonb,
--   'classic', true, false, false, 4.9, 33
-- ),
-- (
--   'bloom-line', 'Bloom Line', 'بلوم لاين', 55.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'A striking framed border of scarlet and crimson botanical garlands bordering an ultra-pure pearl center.',
--   'إطار متميز من أغصان الزهور القرمزية والحمراء.', true, 6,
--   '{"flat": "/images/products/bloom-line-flat.webp", "model": "/images/products/model-rose-pink.jpg", "zoom": "/images/products/model-rose-pink.jpg"}'::jsonb,
--   '[
--     {"id": "bl-scarlet", "nameEn": "SCARLET BLACK", "nameAr": "أحمر وأسود", "colorCode": "#B82626", "stock": 4},
--     {"id": "bl-emerald", "nameEn": "EMERALD NOIR", "nameAr": "زمردي أسود", "colorCode": "#1A4D3B", "stock": 2}
--   ]'::jsonb,
--   'floral', false, false, false, 4.9, 26
-- ),
-- (
--   'blossoms', 'Blossoms', 'بلوسومز', 55.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'Cherry blossom bouquets scattered over rich noir with hand-hemmed corners.',
--   'باقات من أزهار الكرز الناعمة منثورة على حرير أسود فاخر.', true, 3,
--   '{"flat": "/images/products/blossoms-flat.webp", "model": "/images/products/model-rose-pink.jpg", "zoom": "/images/products/model-rose-pink.jpg"}'::jsonb,
--   '[
--     {"id": "bs-pink-noir", "nameEn": "PETAL NOIR", "nameAr": "أسود ووردي", "colorCode": "#2B2628", "stock": 3}
--   ]'::jsonb,
--   'floral', false, false, false, 4.7, 19
-- ),
-- (
--   'dentelle', 'Dentelle', 'دانتيل', 55.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'Silver-grey heirloom lace embroidery borders printed on deep jet.',
--   'تطريز دانتيل فضي ورمادي تراثي فائق الدقة.', true, 8,
--   '{"flat": "/images/products/dentelle-flat.webp", "model": "/images/products/model-black-gold.jpg", "zoom": "/images/products/model-black-gold.jpg"}'::jsonb,
--   '[
--     {"id": "dt-silver-noir", "nameEn": "SILVER NOIR", "nameAr": "أسود فضي", "colorCode": "#1C1C1E", "stock": 5},
--     {"id": "dt-champagne", "nameEn": "GOLD NOIR", "nameAr": "أسود ذهبي", "colorCode": "#242017", "stock": 3}
--   ]'::jsonb,
--   'heritage', false, false, true, 5.0, 51
-- ),
-- (
--   'silk-noir', 'Noir', 'سيلك نوار', 55.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'The definitive pure black scarf with tone-on-tone jacquard weave.',
--   'الفولار الأسود النقي الكلاسيكي بنسج جاكار ناعم.', true, 14,
--   '{"flat": "/images/products/silk-noir-flat.webp", "model": "/images/products/model-black-gold.jpg", "zoom": "/images/products/model-black-gold.jpg"}'::jsonb,
--   '[
--     {"id": "sn-pure-black", "nameEn": "JET BLACK", "nameAr": "أسود داكن", "colorCode": "#111111", "stock": 14}
--   ]'::jsonb,
--   'classic', false, false, false, 4.9, 64
-- ),
-- (
--   'jasmine', 'Jasmine', 'ياسمين', 60.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'Delicate jasmine blossoms sketched in warm bistre brown tones on almond.',
--   'أزهار الياسمين الرقيقة مرسومة بظلال البني الدافئ.', true, 5,
--   '{"flat": "/images/products/jasmine-flat.webp", "model": "/images/products/model-beige-blue.jpg", "zoom": "/images/products/model-beige-blue.jpg"}'::jsonb,
--   '[
--     {"id": "js-almond", "nameEn": "ALMOND LATTE", "nameAr": "لوزي حليبي", "colorCode": "#E8DCD1", "stock": 3},
--     {"id": "js-blush", "nameEn": "BLUSH NUDE", "nameAr": "نيود زهري", "colorCode": "#E5D0C8", "stock": 2}
--   ]'::jsonb,
--   'floral', false, true, false, 4.9, 15
-- ),
-- (
--   'ekleel', 'Ekleel', 'إكليل', 60.00, '145 cm', 'Made in Turkey', 'Pure 100%',
--   'A circular garland wreath of watercolor peonies and field blossoms on crisp bridal.',
--   'إكليل مبهج من زهور الفاونيا واللافندر بالألوان المائية.', true, 2,
--   '{"flat": "/images/products/ekleel-flat.webp", "model": "/images/products/hot-model-drape.webp", "zoom": "/images/products/hot-model-drape.webp"}'::jsonb,
--   '[
--     {"id": "ek-multi-floral", "nameEn": "SPRING WREATH", "nameAr": "إكليل الربيع", "colorCode": "#D97398", "stock": 2}
--   ]'::jsonb,
--   'floral', false, true, false, 5.0, 18
-- )
ON CONFLICT (slug) DO NOTHING;
