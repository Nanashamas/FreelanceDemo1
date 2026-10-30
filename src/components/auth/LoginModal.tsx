'use client';

import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { useAuthStore } from '@/store/authStore';
import { X, Mail, AlertCircle, ArrowLeft, CheckCircle, Send } from 'lucide-react';

function GoogleIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}

interface LoginModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  isStandalonePage?: boolean;
}

export default function LoginModal({
  isOpen = true,
  onClose,
  isStandalonePage = false,
}: LoginModalProps) {
  const { setUser } = useAuthStore();

  const [emailValue, setEmailValue] = useState('');
  const [step, setStep] = useState<'input' | 'sent'>('input');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // الاستماع لتسجيل الدخول التلقائي فور رجوع الزبون من Google أو ضغط رابط الإيميل
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          authMethod: session.user.app_metadata?.provider || 'email',
        });
        if (onClose) onClose();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [setUser, onClose]);

  if (!isOpen && !isStandalonePage) return null;

  // 1. تسجيل الدخول المباشر عبر Google
  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setGoogleLoading(true);

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
          },
        });
        if (error) throw error;
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to authenticate with Google. Please try again.');
      setGoogleLoading(false);
    }
  };

  // 2. إرسال رابط الدخول السحري (Magic Link)
  const handleSendLink = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = emailValue.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.auth.signInWithOtp({
          email: cleanEmail,
          options: {
            emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
            shouldCreateUser: true,
          },
        });

        if (error) throw error;
      }

      setStep('sent');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to send sign-in link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetToEmail = () => {
    setStep('input');
    setErrorMessage(null);
  };

  const content = (
    <div className="w-full max-w-[430px] bg-white rounded-sm p-6 sm:p-8 select-none">
      {/* رأس النافذة */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-3xl font-bold text-[#2A1620] tracking-tight">Log in</h2>
          <p className="text-xs text-stone-500 mt-1">
            {step === 'input'
              ? 'Access your saved addresses and order history'
              : 'Check your email to finish signing in'}
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-black rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* رسالة الخطأ إن وجدت */}
      {errorMessage && (
        <div className="mb-4 p-3 rounded-xs bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {step === 'input' ? (
        <div className="space-y-4">
          {/* خيار تسجيل الدخول المباشر بنقرة واحدة مع Google */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="w-full py-3.5 px-4 rounded-xs border border-[#E5E7EB] hover:border-stone-400 bg-white text-stone-800 text-xs font-semibold tracking-wider uppercase flex items-center justify-center gap-3 transition-all hover:bg-stone-50 shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <GoogleIcon className="w-4 h-4 shrink-0" />
            <span>{googleLoading ? 'Connecting...' : 'Continue with Google'}</span>
          </button>

          {/* خط فاصل */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#EAE6DF]" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-white px-3 text-stone-300 font-medium">or </span>
            </div>
          </div>

          {/* خيار الإيميل البديل */}
          <form onSubmit={handleSendLink} className="space-y-3">
            <div>
              <label className="block text-xs text-stone-600 font-medium mb-1.5">
                Email address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={emailValue}
                  onChange={(e) => setEmailValue(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-white border border-[#E5E7EB] focus:border-[#7A4B63] rounded-xs pl-10 pr-3.5 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
                />
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !emailValue.trim()}
              className="w-full py-3.5 bg-[#7A4B63] hover:bg-[#5D3346] active:bg-[#462534] text-white text-xs font-bold tracking-[0.2em] uppercase rounded-xs transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <span>SENDING LINK...</span>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>SEND LINK</span>
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        /* تأكيد إرسال رابط الإيميل */
        <div className="space-y-5 text-center py-2 animate-in fade-in duration-200">
          <div className="mx-auto w-14 h-14 rounded-full bg-[#FAF8F8] border border-[#EAE6DF] flex items-center justify-center text-[#7A4B63]">
            <CheckCircle className="w-8 h-8 text-[#7A4B63]" />
          </div>

          <div>
            <h3 className="text-base font-semibold text-[#1A1A1A]">We sent a sign-in link!</h3>
            <p className="text-xs font-bold text-[#7A4B63] font-mono mt-1 break-all bg-stone-50 py-1 px-2 rounded border border-stone-200 inline-block">
              {emailValue}
            </p>
          </div>

          <div className="p-3 bg-[#FAF8F8] rounded border border-[#EAE6DF] text-[11px] text-stone-600 leading-relaxed text-left">
            Open your email and click <strong>"Sign in"</strong>. You will be logged in immediately without needing any password.
          </div>

          <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
            <button
              type="button"
              onClick={handleResetToEmail}
              className="flex items-center gap-1 hover:text-black underline underline-offset-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change email</span>
            </button>
            <button
              type="button"
              onClick={() => handleSendLink()}
              disabled={loading}
              className="text-[#7A4B63] font-semibold hover:underline disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Resending...' : 'Resend Link'}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (isStandalonePage) {
    return content;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      {/* Modal Card */}
      <div className="relative z-10 shadow-2xl rounded-sm overflow-hidden border border-[#EAE6DF] animate-in fade-in zoom-in-95 duration-200">
        {content}
      </div>
    </div>
  );
}