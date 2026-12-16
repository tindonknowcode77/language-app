'use client';

import React, { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import type { AuthSession, Locale } from '@/lib/types';

interface GoogleSignInButtonProps {
  locale: Locale;
  onSuccess: (session: AuthSession) => void;
  onError: (message: string) => void;
  showDivider?: boolean;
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

let cachedGoogleClientId: string | null =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || null;

export const GoogleSignInButton = React.memo(function GoogleSignInButton({
  locale,
  onSuccess,
  onError,
  showDivider = false,
}: GoogleSignInButtonProps) {
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const [clientId, setClientId] = useState<string | null>(cachedGoogleClientId);
  const [configLoaded, setConfigLoaded] = useState(
    Boolean(cachedGoogleClientId),
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  useEffect(() => {
    if (clientId) return;
    let active = true;
    void api
      .getGoogleConfig()
      .then((cfg) => {
        if (!active) return;
        if (cfg.enabled && cfg.clientId) {
          cachedGoogleClientId = cfg.clientId;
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
            onErrorRef.current('Google sign-in did not return an ID token.');
            return;
          }
          setBusy(true);
          try {
            const session = await api.loginWithGoogle(response.credential);
            onSuccessRef.current(session);
          } catch (err) {
            onErrorRef.current(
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
  }, [clientId]);

  if (!configLoaded || !clientId) {
    return null;
  }

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {showDivider && (
        <div className="w-full flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200/90" />
          <span className="text-[11px] font-medium text-slate-400">
            {locale === 'vi'
              ? 'hoặc tiếp tục với Google'
              : 'or continue with Google'}
          </span>
          <div className="flex-1 h-px bg-slate-200/90" />
        </div>
      )}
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
    </div>
  );
});
