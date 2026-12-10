'use client';

import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register({
              email,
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
    <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      <div className="w-full max-w-md p-8 bg-white border shadow-xl rounded-2xl border-slate-200">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center justify-center text-white bg-blue-600 h-11 w-11 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {tr(locale, 'brand')}
            </h1>
            <p className="text-xs text-slate-500">
              {tr(locale, 'welcomeSub')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-5 text-sm border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`pb-2.5 font-semibold border-b-2 transition ${
              mode === 'login'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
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
            className={`pb-2.5 font-semibold border-b-2 transition ${
              mode === 'register'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tr(locale, 'register')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block mb-1 text-xs font-medium text-slate-600">
                {tr(locale, 'displayName')}
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          )}

          <div>
            <label className="block mb-1 text-xs font-medium text-slate-600">
              {tr(locale, 'email')}
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="block mb-1 text-xs font-medium text-slate-600">
              {tr(locale, 'password')}
            </label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition"
          >
            {loading
              ? '...'
              : mode === 'login'
                ? tr(locale, 'login')
                : tr(locale, 'register')}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs font-medium text-slate-400">
            {locale === 'vi' ? 'hoặc tiếp tục với Google' : 'or continue with Google'}
          </span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <GoogleSignInButton
          locale={locale}
          onSuccess={onAuthenticated}
          onError={(msg) => setError(msg)}
        />
      </div>
    </div>
  );
}
