'use client';

import React from 'react';
import { useAuthStore } from '@/store/authStore';
import LoginModal from './LoginModal';

export default function AuthModal() {
  const { isOpen, closeAuth } = useAuthStore();

  if (!isOpen) return null;

  return <LoginModal isOpen={isOpen} onClose={closeAuth} />;
}
