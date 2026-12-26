import { useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, Share2 } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { getLocalizedVegName, type Language, type Translations } from '../i18n/translations';
import type { OrderMode, VegetableItem } from '../types/store';
import {
  buildRateListWhatsAppMessage,
  getPacksForMode,
  getWhatsAppUrl,
} from '../utils/whatsapp';

interface RateBoardTableProps {
  vegetables: VegetableItem[];
  mode: OrderMode;
  lang: Language;
  t: Translations;
  getQuantity: (productId: string, packId: string) => number;
  onAdd: (productId: string, packId: string) => void;
  onUpdateQty: (productId: string, packId: string, delta: number) => void;
}

export function RateBoardTable({
  vegetables,
  mode,
  lang,
  t,
  getQuantity,
  onAdd,
  onUpdateQty,
}: RateBoardTableProps) {
  const [selectedPacks, setSelectedPacks] = useState<Record<string, string>>({});

  const handleShareRates = () => {
    const msg = buildRateListWhatsAppMessage(vegetables, mode);
    window.open(getWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t.rateBoardTitle} ({mode === 'wholesale' ? t.vegMarketBulk : t.homeRetail})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.rateBoardSub}
          </p>
        </div>
        <button
          type="button"
          onClick={handleShareRates}
          className="flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#1B6B3A] transition hover:bg-emerald-100"
        >
          <Share2 className="h-3.5 w-3.5" />
          {t.shareRateList}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">{t.colVegetable}</th>
              <th className="px-3 py-3">{t.colGrade}</th>
              <th className="px-3 py-3">{t.colPackSize}</th>
              <th className="px-3 py-3">{t.colRateKg}</th>
              <th className="px-3 py-3">{t.colPackPrice}</th>
              <th className="px-4 py-3 text-right">{t.colQuickAdd}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {vegetables.map((veg, rowIdx) => {
              const packs = getPacksForMode(veg, mode);
              const activePackId = selectedPacks[veg.id] ?? packs[0]?.id;
              const pack = packs.find((p) => p.id === activePackId) ?? packs[0];
              if (!pack) return null;

              const qty = getQuantity(veg.id, pack.id);
              const ratePerKg = Math.round(pack.price / pack.weightKg);

              return (
                <motion.tr
                  key={veg.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(rowIdx * 0.03, 0.3) }}
                  className={`transition hover:bg-slate-50/80 dark:hover:bg-slate-800/50 ${
                    qty > 0 ? 'bg-emerald-50/35 dark:bg-emerald-950/30' : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={veg.image}
                        alt={veg.name}
                        className="h-9 w-11 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                      />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100">
                          {getLocalizedVegName(veg.id, veg.name, lang)}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{veg.origin}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {veg.grade}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={pack.id}
                      onChange={(e) =>
                        setSelectedPacks((prev) => ({
                          ...prev,
                          [veg.id]: e.target.value,
                        }))
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {packs.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3 font-semibold text-[#1B6B3A] tabular-nums dark:text-emerald-400">
                    {STORE_CONFIG.currencySymbol}
                    {ratePerKg}/kg
                  </td>
                  <td className="px-3 py-3 text-sm font-extrabold text-slate-900 tabular-nums dark:text-white">
                    {STORE_CONFIG.currencySymbol}
                    {pack.price.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!veg.inStock ? (
                      <span className="inline-block rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600">
                        {t.soldOut}
                      </span>
                    ) : qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAdd(veg.id, pack.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white transition ${
                          mode === 'wholesale'
                            ? 'bg-[#D97706] hover:bg-amber-700'
                            : 'bg-[#1B6B3A] hover:bg-[#14522C]'
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {t.addBtn}
                      </button>
                    ) : (
                      <div
                        className={`inline-flex items-center gap-2 rounded-lg px-2 py-1 text-white ${
                          mode === 'wholesale' ? 'bg-[#D97706]' : 'bg-[#1B6B3A]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateQty(veg.id, pack.id, -1)}
                          aria-label="Decrease quantity"
                          className="rounded p-0.5 hover:bg-white/20"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-bold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(veg.id, pack.id, 1)}
                          aria-label="Increase quantity"
                          className="rounded p-0.5 hover:bg-white/20"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
