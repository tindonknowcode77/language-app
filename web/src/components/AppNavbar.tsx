'use client';

import React from 'react';
import {
  BookA,
  Clapperboard,
  Flame,
  GraduationCap,
  Layers,
  LogOut,
  MessageSquareQuote,
  MessagesSquare,
  PhoneCall,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react';
import {
  BottomNavBar,
  type BottomNavItem,
} from '@/components/ui/bottom-nav-bar';
import { tr } from '@/lib/i18n';
import type { AuthUser, Locale } from '@/lib/types';

export type AppTabKey =
  | 'admin'
  | 'porky'
  | 'roleplay'
  | 'patterns'
  | 'video'
  | 'exams'
  | 'dictionary'
  | 'srs'
  | 'profile';

interface AppNavbarProps {
  locale: Locale;
  user: AuthUser;
  isAdmin: boolean;
  activeTab: AppTabKey;
  dueCardsCount: number;
  streakCount: number;
  xp: number;
  onSelectTab: (tab: AppTabKey) => void;
  onSignOut: () => void;
}

/**
 * Clean dual-layer navigation:
 * 1. Minimal top header: Brand + Admin shortcut (left), Streak/XP + Profile + Sign out (right)
 * 2. Floating animated BottomNavBar dock (fixed bottom center) for all learning tabs
 */
export function AppNavbar({
  locale,
  user,
  isAdmin,
  activeTab,
  dueCardsCount,
  streakCount,
  xp,
  onSelectTab,
  onSignOut,
}: AppNavbarProps) {
  const dockItems: BottomNavItem[] = [
    {
      key: 'porky',
      label: tr(locale, 'navPorky'),
      icon: PhoneCall,
      activeClass: 'bg-pink-500/12 text-pink-600',
      activeTextClass: 'text-pink-700',
    },
    {
      key: 'roleplay',
      label: tr(locale, 'navRoleplay'),
      icon: MessagesSquare,
    },
    {
      key: 'patterns',
      label: tr(locale, 'navPatterns'),
      icon: MessageSquareQuote,
    },
    {
      key: 'video',
      label: tr(locale, 'navVideo'),
      icon: Clapperboard,
    },
    {
      key: 'exams',
      label: tr(locale, 'navExams'),
      icon: GraduationCap,
      activeClass: 'bg-violet-500/12 text-violet-600',
      activeTextClass: 'text-violet-700',
    },
    {
      key: 'dictionary',
      label: tr(locale, 'navDictionary'),
      icon: BookA,
    },
    {
      key: 'srs',
      label: tr(locale, 'navSrs'),
      icon: Layers,
      badge: dueCardsCount,
    },
  ];

  const initial = (user.displayName || user.email || 'U')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          {/* Left: Brand + Admin shortcut */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab(isAdmin ? 'admin' : 'porky')}
              className="flex items-center gap-2 group focus:outline-none"
              title="Hungeo"
            >
              <div className="relative h-9 w-9 rounded-full overflow-hidden ring-2 ring-pink-200/90 shadow-xs bg-white transition-transform duration-200 group-hover:scale-105">
                <img
                  src="/hungeo-logo.webp"
                  alt="Hungeo"
                  className="h-full w-full object-cover scale-[1.52]"
                />
              </div>
              <span className="text-sm font-black tracking-tight text-slate-900">
                Hungeo
              </span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => onSelectTab('admin')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  activeTab === 'admin'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100'
                }`}
                title={locale === 'vi' ? 'Bảng quản trị Admin' : 'Admin Console'}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </button>
            )}
          </div>

          {/* Right: Streak, XP, Profile & Sign out */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-2.5 rounded-full bg-slate-50 border border-slate-200/80 px-3 py-1 text-xs font-bold">
              <span
                className="inline-flex items-center gap-1 text-orange-600"
                title={tr(locale, 'streak')}
              >
                <Flame className="h-3.5 w-3.5" />
                {streakCount}
              </span>
              <span className="h-3 w-px bg-slate-200" />
              <span
                className="inline-flex items-center gap-1 text-blue-600"
                title={tr(locale, 'xp')}
              >
                <Star className="h-3.5 w-3.5" />
                {xp} XP
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              title={tr(locale, 'navProfile')}
              className={`inline-flex items-center gap-1.5 rounded-full border pl-1 pr-2.5 py-1 text-xs font-bold transition ${
                activeTab === 'profile'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  className="h-6 w-6 rounded-full object-cover"
                />
              ) : (
                <span
                  className={`h-6 w-6 rounded-full text-[11px] font-extrabold flex items-center justify-center ${
                    activeTab === 'profile'
                      ? 'bg-white/20 text-white'
                      : 'bg-indigo-100 text-indigo-700'
                  }`}
                >
                  {initial || <User className="h-3.5 w-3.5" />}
                </span>
              )}
              <span className="hidden sm:inline max-w-[100px] truncate">
                {user.displayName || tr(locale, 'navProfile')}
              </span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              title={tr(locale, 'signOut')}
              aria-label={tr(locale, 'signOut')}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{tr(locale, 'signOut')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Floating Animated Bottom Nav Bar */}
      <BottomNavBar
        stickyBottom
        items={dockItems}
        activeKey={activeTab}
        onSelect={(key) => onSelectTab(key as AppTabKey)}
      />
    </>
  );
}
