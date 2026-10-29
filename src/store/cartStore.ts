import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, Product, ShippingZone, Variant } from '@/types/product';
import { SHIPPING_ZONES } from '@/data/products';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  selectedShippingZone: ShippingZone;
  freeShippingThreshold: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, variant: Variant, quantity?: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  clearCart: () => void;
  setShippingZone: (zone: ShippingZone) => void;
  getSubtotal: () => number;
  getItemCount: () => number;
  getShippingCost: () => number;
  getTotal: () => number;
}

// دالة مساعدة لتحديد المخزون الفعلي المتوفر للقطعة
const getMaxStock = (product: Product, variant?: Variant): number => {
  return (
    variant?.stock ??
    (product as any).stock_quantity ??
    (product as any).inventory ??
    1
  );
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      selectedShippingZone: SHIPPING_ZONES[0], // Lebanon delivery default
      freeShippingThreshold: 150,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (product, variant, quantity = 1) => {
        set((state) => {
          const maxStock = getMaxStock(product, variant);
          const existingIndex = state.items.findIndex(
            (item) => item.product.id === product.id && item.selectedVariant.id === variant.id
          );

          if (existingIndex > -1) {
            const updated = [...state.items];
            const currentQty = updated[existingIndex].quantity;
            // حصر الكمية بحيث لا تتجاوز المخزون الأقصى
            updated[existingIndex].quantity = Math.min(currentQty + quantity, maxStock);
            return { items: updated, isOpen: true };
          }

          // إضافة عنصر جديد بعد التأكد من عدم تجاوز المخزون الأقصى
          const initialQty = Math.min(Math.max(1, quantity), maxStock);
          return {
            items: [...state.items, { product, selectedVariant: variant, quantity: initialQty }],
            isOpen: true,
          };
        });
      },

      removeItem: (productId, variantId) => {
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.product.id === productId && item.selectedVariant.id === variantId)
          ),
        }));
      },

      updateQuantity: (productId, variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId, variantId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) => {
            if (item.product.id === productId && item.selectedVariant.id === variantId) {
              const maxStock = getMaxStock(item.product, item.selectedVariant);
              // تقييد الكمية بين 1 والحد الأقصى للمخزون
              const clampedQty = Math.min(Math.max(1, quantity), maxStock);
              return { ...item, quantity: clampedQty };
            }
            return item;
          }),
        }));
      },

      clearCart: () => set({ items: [] }),

      setShippingZone: (zone) => set({ selectedShippingZone: zone }),

      getSubtotal: () => {
        return get().items.reduce((total, item) => total + item.product.price * item.quantity, 0);
      },

      getItemCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getShippingCost: () => {
        const subtotal = get().getSubtotal();
        if (subtotal >= get().freeShippingThreshold || subtotal === 0) {
          return 0;
        }
        return get().selectedShippingZone.rate;
      },

      getTotal: () => {
        return get().getSubtotal() + get().getShippingCost();
      },
    }),
    {
      name: 'rosalie-cart-storage',
      partialize: (state) => ({
        items: state.items,
        selectedShippingZone: state.selectedShippingZone,
      }),
    }
  )
);