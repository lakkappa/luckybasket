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

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.035, 0.25),
        layout: { type: 'spring', stiffness: 320, damping: 28 },
      }}
      whileHover={{ y: -5 }}
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs transition-shadow hover:shadow-lg dark:bg-slate-900 ${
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
          className={`relative mb-3 flex h-40 items-center justify-center overflow-hidden rounded-xl ${product.accentBg}`}
        >
          <motion.img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span
            className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-2xs ${
              product.grade === 'Organic'
                ? 'bg-emerald-700 text-white'
                : 'bg-white/95 text-slate-700'
            }`}
          >
            {product.grade}
          </span>
          <AnimatePresence>
            {qty > 0 && product.inStock && (
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm ${
                  mode === 'wholesale' ? 'bg-[#D97706]' : 'bg-[#1B6B3A]'
                }`}
              >
                {t.inCart} ×{qty}
              </motion.span>
            )}
          </AnimatePresence>
          {!product.inStock && (
            <span className="absolute top-2.5 right-2.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {t.soldOut}
            </span>
          )}
        </div>

        {/* Title & Origin */}
        <div className="mb-1 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 leading-snug dark:text-slate-100">
              {displayName}
            </h3>
            {product.localName && (
              <p className="text-xs text-slate-500 dark:text-slate-400">{product.localName}</p>
            )}
          </div>
          <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-[#1B6B3A] tabular-nums dark:bg-emerald-950/60 dark:text-emerald-300">
            {STORE_CONFIG.currencySymbol}
            {ratePerKg}/kg
          </span>
        </div>

        <p className="mb-2 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <MapPin className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span className="truncate">{product.origin}</span>
        </p>
        <p className="mb-3 text-xs text-slate-600 line-clamp-2 dark:text-slate-400">{product.harvestNote}</p>

        {/* Pack Size Selector */}
        <div className="mb-4">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {mode === 'wholesale' ? t.bulkPack : t.selectPack}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {packs.map((pack) => {
              const isSelected = pack.id === activePack.id;
              return (
                <motion.button
                  key={pack.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelectedPackId(pack.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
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

      {/* Price & Add to Cart */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
        <motion.div
          key={`${activePack.id}-${activePack.price}`}
          initial={{ opacity: 0.5, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
        >
          <span className="text-lg font-extrabold text-slate-900 tabular-nums dark:text-white">
            {STORE_CONFIG.currencySymbol}
            {activePack.price.toLocaleString('en-IN')}
          </span>
          <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">/ {activePack.label}</span>
        </motion.div>

        <AnimatePresence mode="wait" initial={false}>
          {!product.inStock ? (
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-400"
            >
              {t.unavailable}
            </button>
          ) : qty === 0 ? (
            <motion.button
              key="add-btn"
              type="button"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              onClick={() => onAdd(product.id, activePack.id)}
              className={`flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-xs transition ${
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
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              className={`flex items-center gap-2 rounded-xl px-2 py-1 text-white shadow-xs ${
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
                className="min-w-5 text-center text-sm font-bold tabular-nums"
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
