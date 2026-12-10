'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { Button } from '@/components/ui/button';
import { CloudWatchFace } from '@/components/ui/cloud-watch-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { tr } from '@/lib/i18n';
import type { AuthSession, Locale } from '@/lib/types';

interface AuthViewProps {
  locale: Locale;
  onAuthenticated: (session: AuthSession) => void;
}

export function AuthView({ locale, onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isTypingPassword, setIsTypingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session =
        mode === 'login'
          ? await api.login(email.trim(), password)
          : await api.register({
              email: email.trim(),
              password,
              displayName: displayName.trim(),
            });
      onAuthenticated(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen p-4 overflow-hidden bg-gradient-to-br from-sky-100 via-indigo-50 to-pink-100">
      {/* Ambient pastel clouds */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-sky-300/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-pink-300/35 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 right-1/4 h-64 w-64 rounded-full bg-indigo-200/30 blur-3xl" />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white/75 backdrop-blur-xl border border-white/90 shadow-2xl p-6 sm:p-8 flex flex-col items-center gap-5">
        {/* Interactive Piggy Mascot (clean, no frame, no title text) */}
        <CloudWatchFace
          isTypingPassword={isTypingPassword}
          isPeeking={isTypingPassword && showPassword}
        />

        {/* Segmented Pill Mode Switcher */}
        <div className="w-full grid grid-cols-2 gap-1 rounded-2xl bg-slate-100/90 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-xl py-2 text-xs sm:text-sm font-bold transition ${
              mode === 'login'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tr(locale, 'login')}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`rounded-xl py-2 text-xs sm:text-sm font-bold transition ${
              mode === 'register'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tr(locale, 'register')}
          </button>
        </div>

        {/* Auth Form with shadcn/ui Inputs & Button */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3.5">
          {mode === 'register' && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="auth-displayName" className="text-xs font-semibold text-slate-700">
                {tr(locale, 'displayName')}
              </Label>
              <div className="relative">
                <User className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="auth-displayName"
                  type="text"
                  required
                  minLength={2}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={locale === 'vi' ? 'Tên hiển thị của bạn' : 'Your display name'}
                  className="pl-9 rounded-xl bg-white/90 border-slate-200 focus-visible:ring-indigo-500"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="auth-email" className="text-xs font-semibold text-slate-700">
              {tr(locale, 'email')}
            </Label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="pl-9 rounded-xl bg-white/90 border-slate-200 focus-visible:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="auth-password" className="text-xs font-semibold text-slate-700">
              {tr(locale, 'password')}
            </Label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setIsTypingPassword(true)}
                onBlur={() => setIsTypingPassword(false)}
                placeholder="••••••••"
                className="pl-9 pr-10 rounded-xl bg-white/90 border-slate-200 focus-visible:ring-indigo-500"
              />
              <button
                type="button"
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="mt-1 w-full h-11 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold shadow-md transition"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                {locale === 'vi' ? 'Đang xử lý...' : 'Please wait...'}
              </span>
            ) : mode === 'login' ? (
              tr(locale, 'login')
            ) : (
              tr(locale, 'register')
            )}
          </Button>
        </form>

        <div className="w-full flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200/90" />
          <span className="text-[11px] font-medium text-slate-400">
            {locale === 'vi'
              ? 'hoặc tiếp tục với Google'
              : 'or continue with Google'}
          </span>
          <div className="flex-1 h-px bg-slate-200/90" />
        </div>

        <div className="w-full">
          <GoogleSignInButton
            locale={locale}
            onSuccess={onAuthenticated}
            onError={(msg) => setError(msg)}
          />
        </div>
      </div>
    </div>
  );
}
