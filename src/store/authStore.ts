import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  authMethod: 'whatsapp' | 'email' | 'google' | string;
}

interface AuthState {
  isOpen: boolean;
  user: AuthUser | null;
  openAuth: () => void;
  closeAuth: () => void;
  toggleAuth: () => void;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isOpen: false,
      user: null,

      openAuth: () => set({ isOpen: true }),
      closeAuth: () => set({ isOpen: false }),
      toggleAuth: () => set((state) => ({ isOpen: !state.isOpen })),

      setUser: (user) => set({ user, isOpen: false }),
      logout: () => set({ user: null }),
    }),
    {
      name: 'rosalie-auth-storage',
      partialize: (state) => ({ user: state.user }),
    }
  )
);
