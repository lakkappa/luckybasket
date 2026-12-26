import { AnimatePresence, motion } from 'framer-motion';
import {
  Headphones,
  Home,
  Moon,
  Settings,
  ShoppingBag,
  Store,
  Sun,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { LANGUAGE_OPTIONS, type Language, type Translations } from '../i18n/translations';
import type { OrderMode } from '../types/store';
import { Logo } from './Logo';

interface HeaderProps {
  mode: OrderMode;
  onModeChange: (mode: OrderMode) => void;
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  t: Translations;
}

export function Header({
  mode,
  onModeChange,
  cartCount,
  cartTotal,
  onOpenCart,
  onOpenAdmin,
  theme,
  onToggleTheme,
  lang,
  onChangeLang,
  t,
}: HeaderProps) {
  const scrollToSupport = () => {
    document
      .getElementById('ceo-support-heading')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-white/90 shadow-sm backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/90">
      {/* Signature Top Gradient Accent Line */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#14522C] via-[#25D366] to-amber-500" />

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Designer Brand Lockup */}
        <motion.a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="group"
        >
          <Logo farmDirectLabel={t.farmDirect} />
        </motion.a>

        {/* Elevated Center Channel Switcher */}
        <div
          className="relative flex items-center rounded-2xl border border-slate-200/90 bg-slate-100/95 p-1 shadow-inner dark:border-slate-700/80 dark:bg-slate-800/95"
          role="group"
          aria-label="Order Mode"
        >
          <button
            type="button"
            onClick={() => onModeChange('retail')}
            className={`relative z-10 flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors sm:text-sm ${
              mode === 'retail'
                ? 'text-[#1B6B3A] dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {mode === 'retail' && (
              <motion.span
                layoutId="mode-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-white shadow-sm ring-1 ring-emerald-900/5 dark:bg-slate-700 dark:ring-white/10"
              />
            )}
            <Home className="h-3.5 w-3.5" />
            <span>{t.homeRetail}</span>
          </button>

          <button
            type="button"
            onClick={() => onModeChange('wholesale')}
            className={`relative z-10 flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors sm:text-sm ${
              mode === 'wholesale'
                ? 'text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {mode === 'wholesale' && (
              <motion.span
                layoutId="mode-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#D97706] to-amber-500 shadow-sm"
              />
            )}
            <Store className="h-3.5 w-3.5" />
            <span>{t.vegMarketBulk}</span>
          </button>
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2">
          {/* Language Switcher (EN / HI / KN) */}
          <div
            className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] font-bold shadow-2xs dark:border-slate-700 dark:bg-slate-800"
            role="group"
            aria-label="Language Selector"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLang(opt.code)}
                title={opt.label}
                className={`rounded-lg px-2 py-1 transition ${
                  lang === opt.code
                    ? 'bg-[#1B6B3A] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            onClick={scrollToSupport}
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50/60 lg:flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500"
          >
            <Headphones className="h-3.5 w-3.5 text-[#1B6B3A] dark:text-emerald-400" />
            <span>{t.support}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.9, rotate: 20 }}
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-2xs transition hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenAdmin}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500"
          >
            <Settings className="h-3.5 w-3.5 text-[#1B6B3A] dark:text-emerald-400" />
            <span>{t.admin}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={onOpenCart}
            className="hidden items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#14522C] via-[#1B6B3A] to-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-900/15 transition hover:shadow-lg sm:flex"
          >
            <motion.span
              key={`bag-${cartCount}`}
              animate={cartCount > 0 ? { rotate: [0, -14, 14, -6, 0] } : {}}
              transition={{ duration: 0.45 }}
            >
              <ShoppingBag className="h-4 w-4" />
            </motion.span>
            <span>{t.cart}</span>
            <AnimatePresence mode="popLayout">
              <motion.span
                key={cartCount}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                className="rounded-lg bg-white/20 px-2 py-0.5 text-xs font-extrabold tabular-nums"
              >
                {cartCount}
              </motion.span>
            </AnimatePresence>
            {cartTotal > 0 && (
              <span className="border-l border-white/25 pl-2.5 text-xs font-extrabold tabular-nums">
                {STORE_CONFIG.currencySymbol}
                {cartTotal.toLocaleString('en-IN')}
              </span>
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
}
