'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard,
  Home,
  LineChart,
  MessageCircle,
  Trophy,
  User,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BottomNavItem {
  key?: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  activeClass?: string;
  activeTextClass?: string;
}

const defaultNavItems: BottomNavItem[] = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'portfolio', label: 'Portfolio', icon: LineChart },
  { key: 'transactions', label: 'Transactions', icon: CreditCard },
  { key: 'messages', label: 'Messages', icon: MessageCircle },
  { key: 'rewards', label: 'Rewards', icon: Trophy },
  { key: 'profile', label: 'Profile', icon: User },
];

const EXPANDED_LABEL_WIDTH = 76;

export type BottomNavBarProps = {
  items?: BottomNavItem[];
  activeKey?: string;
  onSelect?: (key: string, index: number) => void;
  className?: string;
  defaultIndex?: number;
  stickyBottom?: boolean;
};

export function BottomNavBar({
  items = defaultNavItems,
  activeKey,
  onSelect,
  className,
  defaultIndex = 0,
  stickyBottom = false,
}: BottomNavBarProps) {
  const [internalIndex, setInternalIndex] = useState(defaultIndex);

  const controlledIndex =
    activeKey !== undefined
      ? items.findIndex((item) => (item.key ?? item.label) === activeKey)
      : -1;
  const activeIndex = activeKey !== undefined ? controlledIndex : internalIndex;

  return (
    <motion.nav
      initial={{ scale: 0.92, opacity: 0, y: 12 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      role="navigation"
      aria-label="Bottom Navigation"
      className={cn(
        'bg-card/95 backdrop-blur-md border border-border rounded-full flex items-center p-1.5 shadow-xl shadow-slate-900/10 gap-0.5 sm:gap-1 max-w-[96vw] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden h-[54px]',
        stickyBottom && 'fixed inset-x-0 bottom-4 mx-auto z-30 w-fit',
        className,
      )}
    >
      {items.map((item, idx) => {
        const Icon = item.icon;
        const itemKey = item.key ?? item.label;
        const isActive = activeIndex === idx;

        return (
          <motion.button
            key={itemKey}
            whileTap={{ scale: 0.96 }}
            className={cn(
              'shrink-0 flex items-center justify-center px-2.5 sm:px-3 py-2 rounded-full transition-colors duration-200 relative h-10 min-w-[42px] max-h-[44px]',
              isActive
                ? item.activeClass ||
                    'bg-primary/10 text-primary'
                : 'bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
            )}
            onClick={() => {
              if (activeKey === undefined) {
                setInternalIndex(idx);
              }
              onSelect?.(itemKey, idx);
            }}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
            title={item.label}
            type="button"
          >
            <span className="relative inline-flex items-center justify-center shrink-0">
              <Icon
                size={20}
                strokeWidth={isActive ? 2.25 : 2}
                aria-hidden
                className="transition-colors duration-200"
              />
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold leading-4 text-center shadow-xs">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </span>

            <motion.div
              initial={false}
              animate={{
                width: isActive ? `${EXPANDED_LABEL_WIDTH}px` : '0px',
                opacity: isActive ? 1 : 0,
                marginLeft: isActive ? '7px' : '0px',
              }}
              transition={{
                width: { type: 'spring', stiffness: 350, damping: 32 },
                opacity: { duration: 0.19 },
                marginLeft: { duration: 0.19 },
              }}
              className="overflow-hidden flex items-center"
            >
              <span
                className={cn(
                  'font-bold text-xs whitespace-nowrap select-none transition-opacity duration-200 overflow-hidden text-ellipsis leading-none',
                  isActive
                    ? item.activeTextClass || 'text-primary'
                    : 'opacity-0',
                )}
              >
                {item.label}
              </span>
            </motion.div>
          </motion.button>
        );
      })}
    </motion.nav>
  );
}

export default BottomNavBar;
