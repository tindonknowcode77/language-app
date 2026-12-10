'use client';

import React, { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import type { AuthSession, Locale } from '@/lib/types';

interface GoogleSignInButtonProps {
  locale: Locale;
  onSuccess: (session: AuthSession) => void;
  onError: (message: string) => void;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      width?: number;
      text?: 'signin_with' | 'continue_with';
      shape?: 'rectangular' | 'pill';
    },
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

export function GoogleSignInButton({
  locale,
  onSuccess,
  onError,
}: GoogleSignInButtonProps) {
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const [clientId, setClientId] = useState<string | null>(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || null,
  );
  const [configLoaded, setConfigLoaded] = useState(
    Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim()),
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (clientId) return;
    let active = true;
    void api
      .getGoogleConfig()
      .then((cfg) => {
        if (!active) return;
        if (cfg.enabled && cfg.clientId) {
          setClientId(cfg.clientId);
        }
      })
      .catch(() => {
        // Ignore; handled by configLoaded check
      })
      .finally(() => {
        if (active) setConfigLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [clientId]);

  useEffect(() => {
    if (!clientId || !buttonRef.current) return;

    const renderGoogleBtn = () => {
      const gsi = window.google?.accounts?.id;
      if (!gsi || !buttonRef.current) return;

      buttonRef.current.innerHTML = '';
      gsi.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response.credential) {
            onError('Google sign-in did not return an ID token.');
            return;
          }
          setBusy(true);
          try {
            const session = await api.loginWithGoogle(response.credential);
            onSuccess(session);
          } catch (err) {
            onError(
              err instanceof Error ? err.message : 'Google authentication failed',
            );
          } finally {
            setBusy(false);
          }
        },
      });

      gsi.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: 'continue_with',
        shape: 'rectangular',
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleBtn();
      return;
    }

    const existingScript = document.getElementById('google-gsi-client');
    if (existingScript) {
      existingScript.addEventListener('load', renderGoogleBtn);
      return () => existingScript.removeEventListener('load', renderGoogleBtn);
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-client';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleBtn;
    document.head.appendChild(script);
  }, [clientId, onError, onSuccess]);

  if (!configLoaded) {
    return null;
  }

  if (!clientId) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600">
        <p className="font-semibold text-slate-700 mb-1">
          {locale === 'vi'
            ? 'Đăng nhập bằng Google chưa được kích hoạt'
            : 'Google Sign-In is not configured yet'}
        </p>
        <p>
          {locale === 'vi'
            ? 'Điền GOOGLE_CLIENT_ID vào file backend/.env (Authorized JS Origin: http://localhost:3001) rồi tải lại trang để bật nút Google.'
            : 'Set GOOGLE_CLIENT_ID in backend/.env (Authorized JS Origin: http://localhost:3001) and reload to enable Google Sign-In.'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={buttonRef}
        className={busy ? 'opacity-50 pointer-events-none' : ''}
      />
      {busy && (
        <span className="text-xs text-slate-500">
          {locale === 'vi'
            ? 'Đang xác thực với Google...'
            : 'Verifying with Google...'}
        </span>
      )}
    </div>
  );
}
