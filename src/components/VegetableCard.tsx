import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Minus, Plus } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { getLocalizedVegName, type Language, type Translations } from '../i18n/translations';
import type { OrderMode, VegetableItem } from '../types/store';
import { getPacksForMode } from '../utils/whatsapp';

interface VegetableCardProps {
  product: VegetableItem;
  mode: OrderMode;
  index: number;
  lang: Language;
  t: Translations;
  getQuantity: (productId: string, packId: string) => number;
  onAdd: (productId: string, packId: string) => void;
  onUpdateQty: (productId: string, packId: string, delta: number) => void;
}

export function VegetableCard({
  product,
  mode,
  index,
  lang,
  t,
  getQuantity,
  onAdd,
  onUpdateQty,
}: VegetableCardProps) {
  const displayName = getLocalizedVegName(product.id, product.name, lang);
  const packs = getPacksForMode(product, mode);
  const [selectedPackId, setSelectedPackId] = useState<string>(packs[0]?.id ?? '');

  useEffect(() => {
    setSelectedPackId(packs[0]?.id ?? '');
  }, [mode, product.id]);

  const activePack = packs.find((p) => p.id === selectedPackId) ?? packs[0];
  if (!activePack) return null;

  const qty = getQuantity(product.id, activePack.id);
  const ratePerKg = Math.round(activePack.price / activePack.weightKg);
  const discountPct =
    activePack.mrp && activePack.mrp > activePack.price
      ? Math.round(((activePack.mrp - activePack.price) / activePack.mrp) * 100)
      : 0;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{
        duration: 0.25,
        delay: Math.min(index * 0.03, 0.2),
        layout: { type: 'spring', stiffness: 320, damping: 28 },
      }}
      whileHover={{ y: -4 }}
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-2.5 shadow-xs transition-shadow hover:shadow-lg sm:p-4 dark:bg-slate-900 ${
        qty > 0
          ? mode === 'wholesale'
            ? 'border-amber-400 ring-2 ring-amber-400/25 dark:border-amber-500'
            : 'border-emerald-400 ring-2 ring-emerald-500/25 dark:border-emerald-500'
          : 'border-slate-200/80 hover:border-emerald-300 dark:border-slate-800 dark:hover:border-emerald-600'
      }`}
    >
      <div>
        {/* Visual Header */}
        <div
          className={`relative mb-2.5 flex h-28 items-center justify-center overflow-hidden rounded-xl sm:mb-3 sm:h-40 ${product.accentBg}`}
        >
          <motion.img
            src={product.image}
            alt={displayName}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span
            className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-2xs sm:top-2.5 sm:left-2.5 sm:px-2.5 sm:text-[11px] ${
              product.grade === 'Organic'
                ? 'bg-emerald-700 text-white'
                : 'bg-white/95 text-slate-700'
            }`}
          >
            {product.grade}
          </span>
          {discountPct > 0 && product.inStock && (
            <span className="absolute bottom-2 left-2 rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs sm:bottom-2.5 sm:left-2.5 sm:px-2">
              {discountPct}% {t.offLabel}
            </span>
          )}
          <AnimatePresence>
            {qty > 0 && product.inStock && (
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                className={`absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow-sm sm:top-2.5 sm:right-2.5 sm:px-2.5 sm:text-[11px] ${
                  mode === 'wholesale' ? 'bg-[#D97706]' : 'bg-[#1B6B3A]'
                }`}
              >
                ×{qty}
              </motion.span>
            )}
          </AnimatePresence>
          {!product.inStock && (
            <span className="absolute top-2 right-2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white sm:top-2.5 sm:right-2.5 sm:px-2.5 sm:text-[11px]">
              {t.soldOut}
            </span>
          )}
        </div>

        {/* Title & Per-Kg Rate */}
        <div className="mb-1 flex items-start justify-between gap-1.5">
          <div className="min-w-0">
            <h3 className="truncate text-xs font-bold text-slate-900 leading-snug sm:text-base dark:text-slate-100">
              {displayName}
            </h3>
            {product.localName && (
              <p className="truncate text-[10px] text-slate-500 sm:text-xs dark:text-slate-400">
                {product.localName}
              </p>
            )}
          </div>
          <span className="shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#1B6B3A] tabular-nums sm:px-2 sm:text-xs dark:bg-emerald-950/60 dark:text-emerald-300">
            {STORE_CONFIG.currencySymbol}
            {ratePerKg}/kg
          </span>
        </div>

        <p className="mb-1.5 hidden items-center gap-1 text-xs text-slate-500 sm:flex dark:text-slate-400">
          <MapPin className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span className="truncate">{product.origin}</span>
        </p>
        <p className="mb-2.5 hidden text-xs text-slate-600 line-clamp-2 sm:mb-3 sm:block dark:text-slate-400">
          {product.harvestNote}
        </p>

        {/* Pack Size Selector */}
        <div className="mb-3 sm:mb-4">
          <p className="mb-1 hidden text-[11px] font-semibold uppercase tracking-wide text-slate-400 sm:block">
            {mode === 'wholesale' ? t.bulkPack : t.selectPack}
          </p>
          <div className="flex flex-wrap gap-1 sm:gap-1.5">
            {packs.map((pack) => {
              const isSelected = pack.id === activePack.id;
              return (
                <motion.button
                  key={pack.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelectedPackId(pack.id)}
                  className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition sm:px-2.5 sm:py-1 sm:text-xs ${
                    isSelected
                      ? mode === 'wholesale'
                        ? 'border-[#D97706] bg-amber-50 text-amber-900 shadow-2xs dark:bg-amber-950/50 dark:text-amber-200'
                        : 'border-[#1B6B3A] bg-emerald-50 text-[#1B6B3A] shadow-2xs dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {pack.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Price & Add to Cart (Stacked cleanly on narrow mobile, inline on sm+) */}
      <div className="flex flex-col gap-2 border-t border-slate-100 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:pt-3 dark:border-slate-800">
        <motion.div
          key={`${activePack.id}-${activePack.price}`}
          initial={{ opacity: 0.5, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="leading-tight"
        >
          <span className="text-sm font-extrabold text-slate-900 tabular-nums sm:text-lg dark:text-white">
            {STORE_CONFIG.currencySymbol}
            {activePack.price.toLocaleString('en-IN')}
          </span>
          {activePack.mrp && activePack.mrp > activePack.price && (
            <span className="ml-1 text-[10px] text-slate-400 line-through tabular-nums sm:text-xs">
              {STORE_CONFIG.currencySymbol}
              {activePack.mrp.toLocaleString('en-IN')}
            </span>
          )}
          <span className="ml-1 text-[10px] text-slate-500 sm:text-xs dark:text-slate-400">
            / {activePack.label}
          </span>
        </motion.div>

        <AnimatePresence mode="wait" initial={false}>
          {!product.inStock ? (
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-xl bg-slate-100 px-3 py-1.5 text-center text-[11px] font-semibold text-slate-400 sm:w-auto sm:px-3.5 sm:py-2 sm:text-xs dark:bg-slate-800"
            >
              {t.unavailable}
            </button>
          ) : qty === 0 ? (
            <motion.button
              key="add-btn"
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              onClick={() => onAdd(product.id, activePack.id)}
              className={`flex w-full items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-white shadow-xs transition sm:w-auto sm:px-4 sm:py-2 ${
                mode === 'wholesale'
                  ? 'bg-[#D97706] hover:bg-amber-700'
                  : 'bg-[#1B6B3A] hover:bg-[#14522C]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              {t.addBtn}
            </motion.button>
          ) : (
            <motion.div
              key="qty-stepper"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              className={`flex w-full items-center justify-between rounded-xl px-2 py-1 text-white shadow-xs sm:w-auto sm:gap-2 ${
                mode === 'wholesale' ? 'bg-[#D97706]' : 'bg-[#1B6B3A]'
              }`}
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => onUpdateQty(product.id, activePack.id, -1)}
                aria-label="Decrease quantity"
                className="rounded-lg p-1 hover:bg-white/20"
              >
                <Minus className="h-3.5 w-3.5" />
              </motion.button>
              <motion.span
                key={qty}
                initial={{ scale: 1.25 }}
                animate={{ scale: 1 }}
                className="min-w-5 text-center text-xs font-bold tabular-nums sm:text-sm"
              >
                {qty}
              </motion.span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => onUpdateQty(product.id, activePack.id, 1)}
                aria-label="Increase quantity"
                className="rounded-lg p-1 hover:bg-white/20"
              >
                <Plus className="h-3.5 w-3.5" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
