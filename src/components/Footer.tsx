import { motion } from 'framer-motion';
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import type { Translations } from '../i18n/translations';
import type { OrderMode } from '../types/store';
import { Logo } from './Logo';

interface FooterProps {
  onSelectMode: (mode: OrderMode) => void;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  t: Translations;
}

export function Footer({ onSelectMode, onOpenCart, onOpenAdmin, t }: FooterProps) {
  const { ceo, storeName, displayPhone, whatsappNumber } = STORE_CONFIG;

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const scrollToSupport = () =>
    document
      .getElementById('ceo-support-heading')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  return (
    <motion.footer
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4 }}
      className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Promise */}
          <div className="space-y-3 lg:col-span-4">
            <Logo compact farmDirectLabel={t.farmDirect} />
            <p className="max-w-sm text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {t.heroSubRetail}.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-[#1B6B3A] dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.award2Sub}
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="space-y-3 lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {t.footerQuickLinks}
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectMode('retail');
                    scrollToTop();
                  }}
                  className="transition hover:text-[#1B6B3A] dark:hover:text-emerald-400"
                >
                  {t.homeRetail}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectMode('wholesale');
                    scrollToTop();
                  }}
                  className="transition hover:text-[#1B6B3A] dark:hover:text-emerald-400"
                >
                  {t.vegMarketBulk}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="transition hover:text-[#1B6B3A] dark:hover:text-emerald-400"
                >
                  {t.cart}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={scrollToSupport}
                  className="transition hover:text-[#1B6B3A] dark:hover:text-emerald-400"
                >
                  {t.support}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="transition hover:text-[#1B6B3A] dark:hover:text-emerald-400"
                >
                  {t.admin}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Delivery & Payment */}
          <div className="space-y-3 lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {t.footerDispatch}
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{t.trustSlotsWholesale}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{t.trustSlotsRetail}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{t.payOnDelivery} / UPI</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Order & Leadership Contact */}
          <div className="space-y-3 lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {t.footerSupportDesk}
            </h4>
            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {ceo.name} ({ceo.title})
              </p>
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 font-bold text-[#1B6B3A] hover:underline dark:text-emerald-400"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                <span className="tabular-nums">WhatsApp: {displayPhone}</span>
              </a>
              <a
                href={`tel:${ceo.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span className="tabular-nums">Call: {displayPhone}</span>
              </a>
              <a
                href={`mailto:${ceo.email}`}
                className="flex items-center gap-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span className="truncate">{ceo.email}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} {storeName}. {t.footerRights}
          </p>
          <p>Fresh Harvest • Home Delivery & Vegetable Market Wholesale</p>
        </div>
      </div>
    </motion.footer>
  );
}
