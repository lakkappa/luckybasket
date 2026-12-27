import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  CheckCircle2,
  Clock,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  RotateCw,
  Search,
  ShoppingBag,
  Sparkles,
  Table2,
  Truck,
  X,
} from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { SmartAgricultureSuite } from './components/agriculture/SmartAgricultureSuite';
import { CartDrawer } from './components/CartDrawer';
import { CeoSupportSection } from './components/CeoSupportSection';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { HowToOrderVideo } from './components/HowToOrderVideo';
import { InstallAppBanner } from './components/InstallAppBanner';
import { RateBoardTable } from './components/RateBoardTable';
import { StaticChatbot } from './components/StaticChatbot';
import { VegetableCard } from './components/VegetableCard';
import { CATEGORIES, STORE_CONFIG, VEGETABLES } from './config/storeConfig';
import { TRANSLATIONS, type Language } from './i18n/translations';
import type {
  CartItem,
  CategoryId,
  OrderMode,
  OrderRecord,
  StoreConfig,
  VegetableItem,
} from './types/store';
import { formatWeight, getPacksForMode, resolveCartLines } from './utils/whatsapp';

const STORAGE_KEY = 'harvestlink_whatsapp_cart_v1';
const CATALOG_STORAGE_KEY = 'luckybasket_catalog_v3';
const STORE_SETTINGS_KEY = 'luckybasket_store_settings_v1';
const LAST_ORDER_KEY = 'luckybasket_last_order_v1';
const ORDER_HISTORY_KEY = 'luckybasket_order_history_v1';
const THEME_KEY = 'luckybasket_theme_v1';
const LANG_KEY = 'luckybasket_lang_v1';

function getCutoffCountdown(): string {
  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setHours(21, 0, 0, 0); // 9:00 PM cutoff for 6:00 AM harvest
  if (now >= cutoff) {
    cutoff.setDate(cutoff.getDate() + 1);
  }
  const diffMs = cutoff.getTime() - now.getTime();
  const hrs = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  const secs = Math.floor((diffMs % 60000) / 1000);
  return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function App() {
  const [mode, setMode] = useState<OrderMode>('retail');
  const [activeView, setActiveView] = useState<AppView>('retail');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [organicOnly, setOrganicOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high' | 'discount'>('default');
  const [viewType, setViewType] = useState<'grid' | 'table'>('grid');
  const [countdown, setCountdown] = useState(getCutoffCountdown);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [orderPlacedToast, setOrderPlacedToast] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'hi' || saved === 'kn') return saved;
      return 'en';
    } catch {
      return 'en';
    }
  });

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const [lastOrder, setLastOrder] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(LAST_ORDER_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orderHistory, setOrderHistory] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDER_HISTORY_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(orderHistory));
    } catch {
      // Ignore storage errors
    }
  }, [orderHistory]);

  const [vegetables, setVegetables] = useState<VegetableItem[]>(() => {
    try {
      const saved = localStorage.getItem(CATALOG_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as VegetableItem[]) : VEGETABLES;
    } catch {
      return VEGETABLES;
    }
  });

  const [storeConfig, setStoreConfig] = useState<StoreConfig>(() => {
    try {
      const saved = localStorage.getItem(STORE_SETTINGS_KEY);
      if (!saved) return STORE_CONFIG;
      const parsed = JSON.parse(saved) as Partial<StoreConfig>;
      const migratedPin =
        !parsed.adminPin || parsed.adminPin === '4760' ? STORE_CONFIG.adminPin : parsed.adminPin;
      return {
        ...STORE_CONFIG,
        ...parsed,
        adminPin: migratedPin,
        upiQrImage: parsed.upiQrImage ?? STORE_CONFIG.upiQrImage,
      };
    } catch {
      return STORE_CONFIG;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORE_SETTINGS_KEY, JSON.stringify(storeConfig));
    } catch {
      // Ignore storage errors
    }
  }, [storeConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(vegetables));
    } catch {
      // Ignore storage quota errors
    }
  }, [vegetables]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(getCutoffCountdown()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const modeCart = useMemo(
    () => cart.filter((item) => item.mode === mode),
    [cart, mode],
  );
  const resolvedLines = useMemo(
    () => resolveCartLines(modeCart, vegetables),
    [modeCart, vegetables],
  );

  const cartCount = resolvedLines.reduce((sum, l) => sum + l.item.quantity, 0);
  const cartTotal = resolvedLines.reduce((sum, l) => sum + l.lineTotal, 0);
  const cartWeight = resolvedLines.reduce((sum, l) => sum + l.lineWeightKg, 0);

  const filteredVegetables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = vegetables.filter((veg) => {
      const matchesCat =
        selectedCategory === 'all' || veg.category === selectedCategory;
      const matchesStock = !inStockOnly || veg.inStock;
      const matchesOrganic = !organicOnly || veg.grade === 'Organic';
      const matchesSearch =
        !q ||
        veg.name.toLowerCase().includes(q) ||
        (veg.localName && veg.localName.toLowerCase().includes(q)) ||
        veg.origin.toLowerCase().includes(q);
      return matchesCat && matchesStock && matchesOrganic && matchesSearch;
    });

    if (sortBy === 'default') return list;

    return [...list].sort((a, b) => {
      const packA = getPacksForMode(a, mode)[0];
      const packB = getPacksForMode(b, mode)[0];
      if (!packA || !packB) return 0;
      const rateA = packA.price / packA.weightKg;
      const rateB = packB.price / packB.weightKg;
      if (sortBy === 'price-low') return rateA - rateB;
      if (sortBy === 'price-high') return rateB - rateA;
      const discA = packA.mrp ? (packA.mrp - packA.price) / packA.mrp : 0;
      const discB = packB.mrp ? (packB.mrp - packB.price) / packB.mrp : 0;
      return discB - discA;
    });
  }, [vegetables, selectedCategory, inStockOnly, organicOnly, searchQuery, sortBy, mode]);

  const getQuantity = (productId: string, packId: string) => {
    const found = cart.find(
      (c) => c.productId === productId && c.packId === packId && c.mode === mode,
    );
    return found?.quantity ?? 0;
  };

  const handleAdd = (productId: string, packId: string) => {
    setCart((prev) => [...prev, { productId, packId, mode, quantity: 1 }]);
  };

  const handleUpdateQty = (productId: string, packId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (
            item.productId === productId &&
            item.packId === packId &&
            item.mode === mode
          ) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0),
    );
  };

  const handleClearModeCart = () => {
    setCart((prev) => prev.filter((item) => item.mode !== mode));
  };

  const handleOrderPlaced = (record: OrderRecord) => {
    setOrderHistory((prev) => [record, ...prev]);
    if (modeCart.length > 0) {
      setLastOrder(modeCart);
      try {
        localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(modeCart));
      } catch {
        // Ignore storage quota errors
      }
    }
    setOrderPlacedToast(true);
    setTimeout(() => setOrderPlacedToast(false), 4000);
  };

  const handleLoadDemoOrders = () => {
    const now = Date.now();
    const demo: OrderRecord[] = [
      {
        id: 'LB-4821',
        createdAt: new Date(now - 3600_000 * 3).toISOString(),
        mode: 'retail',
        customerName: 'Priya Sharma',
        phone: '9876543210',
        paymentPreference: 'Advance UPI',
        totalWeightKg: 4,
        totalAmount: 128,
        items: [
          { productId: 'tomato-country', name: 'Country Tomato', packLabel: '2 kg', quantity: 1, weightKg: 2, lineTotal: 64 },
          { productId: 'onion-red', name: 'Red Onion', packLabel: '2 kg', quantity: 1, weightKg: 2, lineTotal: 60 },
        ],
      },
      {
        id: 'LB-4822',
        createdAt: new Date(now - 3600_000 * 1).toISOString(),
        mode: 'wholesale',
        customerName: 'Ramesh Mandi Stall',
        phone: '9988776655',
        paymentPreference: 'Cash / UPI on Delivery',
        totalWeightKg: 75,
        totalAmount: 1700,
        items: [
          { productId: 'onion-red', name: 'Red Onion', packLabel: '50 kg Sack', quantity: 1, weightKg: 50, lineTotal: 1100 },
          { productId: 'tomato-country', name: 'Country Tomato', packLabel: '25 kg Crate', quantity: 1, weightKg: 25, lineTotal: 600 },
        ],
      },
    ];
    setOrderHistory((prev) => [...demo, ...prev]);
  };

  const handleRepeatLastOrder = () => {
    const matchingModeItems = lastOrder.filter((item) => item.mode === mode);
    const itemsToRestore = matchingModeItems.length > 0 ? matchingModeItems : lastOrder;
    if (itemsToRestore.length === 0) return;

    setCart((prev) => {
      const otherMode = prev.filter((i) => i.mode !== mode);
      const restored = itemsToRestore.map((i) => ({ ...i, mode }));
      return [...otherMode, ...restored];
    });
    setIsCartOpen(true);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-br from-[#FAF8F5] via-[#F3F5F9] to-[#F6F2EA] pb-24 transition-colors duration-300 sm:pb-12 dark:from-slate-950 dark:via-[#0F172A] dark:to-[#111827] dark:text-slate-100">
      {/* Morning Harvest Cutoff Bar */}
      <motion.div
        initial={{ y: -28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-3 pt-[calc(0.375rem+env(safe-area-inset-top))] pb-1.5 text-center text-[11px] font-medium text-white sm:px-4 sm:text-xs"
      >
        <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
          <motion.span
            animate={{ scale: [1, 1.45, 1], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-2 w-2 shrink-0 rounded-full bg-[#25D366]"
          />
          <Clock className="hidden h-3.5 w-3.5 text-[#25D366] sm:inline" />
          <span>
            {t.cutoffPrefix}{' '}
            <span className="font-bold text-emerald-300 tabular-nums">{countdown}</span>{' '}
            {t.cutoffSuffix}
          </span>
        </span>
      </motion.div>

      <Header
        activeView={activeView}
        onViewChange={(view) => {
          setActiveView(view);
          if (view === 'retail' || view === 'wholesale') {
            setMode(view);
          }
        }}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        isAdminUnlocked={isAdminUnlocked}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        lang={lang}
        onChangeLang={setLang}
        t={t}
      />

      <main className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6">
        <InstallAppBanner />
        {activeView === 'agriculture' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-200/80 bg-white/90 px-4 py-2.5 text-xs shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <span className="font-bold text-slate-800 dark:text-slate-100">
                🌾 Smart Agriculture Mode
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {isAdminUnlocked && (
                  <button
                    type="button"
                    onClick={() => setIsAdminOpen(true)}
                    className="rounded-xl bg-[#1B6B3A] px-3 py-1.5 font-bold text-white hover:bg-[#14522C]"
                  >
                    Open LB Admin Tabs
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveView(mode)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  ← Back to Vegetable Store
                </button>
              </div>
            </div>
            <SmartAgricultureSuite storeConfig={storeConfig} />
          </div>
        ) : (
          <>
        {/* Hero Banner */}
        <motion.section
          key={mode}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className={`relative overflow-hidden rounded-2xl p-4 text-white shadow-md sm:rounded-3xl sm:p-8 ${
            mode === 'wholesale'
              ? 'bg-gradient-to-br from-amber-900 via-orange-800 to-amber-700'
              : 'bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#134E4A]'
          }`}
        >
          {/* Decorative Ambient Glow */}
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.18, 0.28, 0.18] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-amber-300/40 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-xs sm:px-3 sm:text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                {t.heroBadge}
              </span>
              <h2 className="mt-2.5 text-xl font-extrabold tracking-tight sm:mt-3 sm:text-4xl">
                {mode === 'wholesale' ? t.heroTitleWholesale : t.heroTitleRetail}
              </h2>
              <p className="mt-1.5 max-w-2xl text-xs text-white/90 sm:mt-2 sm:text-base">
                {mode === 'wholesale' ? t.heroSubWholesale : t.heroSubRetail}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-white/95 sm:mt-5 sm:gap-3 sm:text-xs">
                {[
                  { icon: CheckCircle2, color: 'text-emerald-300', label: t.trustGrading },
                  {
                    icon: Truck,
                    color: 'text-emerald-300',
                    label: mode === 'wholesale' ? t.trustSlotsWholesale : t.trustSlotsRetail,
                  },
                  {
                    icon: MessageCircle,
                    color: 'text-[#25D366]',
                    label: `${t.orderDesk}: ${STORE_CONFIG.displayPhone}`,
                  },
                ].map((badge, i) => (
                  <motion.span
                    key={badge.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + i * 0.06 }}
                    whileHover={{ y: -2, scale: 1.03 }}
                    className="flex items-center gap-1.5 rounded-lg bg-black/15 px-2.5 py-1 backdrop-blur-xs sm:px-3 sm:py-1.5"
                  >
                    <badge.icon className={`h-3.5 w-3.5 ${badge.color}`} />
                    {badge.label}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Floating Showcase Card */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ rotate: 1.5, scale: 1.03 }}
              className="hidden lg:col-span-4 lg:flex lg:justify-end"
            >
              <div className="w-64 overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-2.5 shadow-xl backdrop-blur-md">
                <img
                  src="./images/basket.jpg"
                  alt="Fresh farm vegetable basket"
                  className="h-36 w-full rounded-xl object-cover"
                />
                <div className="mt-2 flex items-center justify-between px-1 text-xs font-semibold">
                  <span>{t.morningBox}</span>
                  <span className="rounded-md bg-[#25D366] px-2 py-0.5 text-slate-950 font-bold">
                    {t.fresh}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* Simple 3-Step Guide (Continuous Marquee on Mobile, 3-Col Grid on Desktop) */}
        {(() => {
          const steps = [
            {
              step: '1',
              icon: ListChecks,
              title: t.step1Title,
              desc: t.step1Desc,
            },
            {
              step: '2',
              icon: ShoppingBag,
              title: t.step2Title,
              desc: t.step2Desc,
            },
            {
              step: '3',
              icon: MessageCircle,
              title: t.step3Title,
              desc: t.step3Desc,
            },
          ];

          return (
            <>
              {/* Mobile Continuous Auto-Running Marquee */}
              <div className="mt-4 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] sm:hidden">
                <motion.div
                  animate={{ x: ['0%', '-50%'] }}
                  transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                  className="flex w-max gap-2.5"
                >
                  {[...steps, ...steps].map((item, idx) => (
                    <div
                      key={`mob-step-${item.step}-${idx}`}
                      className="flex w-[260px] shrink-0 items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-extrabold text-[#1B6B3A] dark:bg-emerald-950/60 dark:text-emerald-400">
                        <item.icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {item.step}. {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Tablet / Desktop 3-Column Grid */}
              <section className="mt-5 hidden grid-cols-3 gap-3 sm:grid">
                {steps.map((item, idx) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: 0.08 * idx, duration: 0.35 }}
                    whileHover={{ y: -3, scale: 1.01 }}
                    className="group flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <motion.div
                      whileHover={{ rotate: 10 }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-extrabold text-[#1B6B3A] transition-transform group-hover:scale-110 dark:bg-emerald-950/60 dark:text-emerald-400"
                    >
                      <item.icon className="h-4 w-4" />
                    </motion.div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {item.step}. {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </section>
            </>
          );
        })()}

        {/* Search & Category Filters */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.3 }}
          className="mt-6 space-y-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-10 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-[#1B6B3A] focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-emerald-900"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {lastOrder.length > 0 && (
                <button
                  type="button"
                  onClick={handleRepeatLastOrder}
                  className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  {t.repeatLastOrder}
                </button>
              )}

              <button
                type="button"
                onClick={() => setInStockOnly((v) => !v)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  inStockOnly
                    ? 'border-[#1B6B3A] bg-emerald-50 text-[#1B6B3A]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {inStockOnly ? `✓ ${t.inStockOnly}` : t.inStockOnly}
              </button>

              <button
                type="button"
                onClick={() => setOrganicOnly((v) => !v)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  organicOnly
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {organicOnly ? `✓ ${t.organicOnly}` : `🌿 ${t.organicOnly}`}
              </button>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'default' | 'price-low' | 'price-high' | 'discount')
                }
                aria-label="Sort vegetables"
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="default">{t.sortRecommended}</option>
                <option value="price-low">{t.sortPriceLow}</option>
                <option value="price-high">{t.sortPriceHigh}</option>
                <option value="discount">{t.sortDiscount}</option>
              </select>

              {/* Card Grid vs Quick Rate Board Toggle */}
              <div className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setViewType('grid')}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                    viewType === 'grid'
                      ? 'bg-[#1B6B3A] text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>{t.cardsView}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewType('table')}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                    viewType === 'table'
                      ? 'bg-[#1B6B3A] text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Table2 className="h-3.5 w-3.5" />
                  <span>{t.rateBoardView}</span>
                </button>
              </div>

              <p className="text-xs font-medium text-slate-500">
                <span className="font-bold text-slate-800 dark:text-slate-200">{filteredVegetables.length}</span>{' '}
                {t.itemsCount}
              </p>
            </div>
          </div>

          {/* BigBasket-Style Visual "Shop by Category" Photo Strip */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.shopByCategory}
              </h3>
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1.5">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <motion.button
                    key={cat.id}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`group relative flex w-24 shrink-0 flex-col items-center rounded-2xl border p-2 text-center transition sm:w-28 ${
                      active
                        ? mode === 'wholesale'
                          ? 'border-[#D97706] bg-amber-50/90 shadow-sm dark:border-amber-500 dark:bg-amber-950/40'
                          : 'border-[#1B6B3A] bg-emerald-50/90 shadow-sm dark:border-emerald-500 dark:bg-emerald-950/40'
                        : 'border-slate-200/90 bg-white hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900'
                    }`}
                  >
                    <div className="mb-1.5 h-12 w-12 overflow-hidden rounded-xl bg-slate-100 sm:h-14 sm:w-14 dark:bg-slate-800">
                      <img
                        src={cat.image}
                        alt={t.categories[cat.id] ?? cat.label}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <span
                      className={`line-clamp-2 text-[11px] font-bold leading-tight ${
                        active
                          ? mode === 'wholesale'
                            ? 'text-amber-900 dark:text-amber-300'
                            : 'text-[#1B6B3A] dark:text-emerald-300'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {t.categories[cat.id] ?? cat.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Product Grid with Layout Transitions */}
        {filteredVegetables.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900"
          >
            <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
              {t.noResults}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-3 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-[#1B6B3A] hover:bg-emerald-100"
            >
              {t.resetFilters}
            </button>
          </motion.div>
        ) : viewType === 'table' ? (
          <RateBoardTable
            vegetables={filteredVegetables}
            mode={mode}
            lang={lang}
            t={t}
            getQuantity={getQuantity}
            onAdd={handleAdd}
            onUpdateQty={handleUpdateQty}
          />
        ) : (
          <motion.section
            layout
            className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredVegetables.map((veg, index) => (
                <VegetableCard
                  key={veg.id}
                  product={veg}
                  mode={mode}
                  index={index}
                  lang={lang}
                  t={t}
                  getQuantity={getQuantity}
                  onAdd={handleAdd}
                  onUpdateQty={handleUpdateQty}
                />
              ))}
            </AnimatePresence>
          </motion.section>
        )}
          </>
        )}
      </main>

      {/* Mobile Sticky Bottom Cart Bar */}
      <AnimatePresence>
        {cartCount > 0 && activeView !== 'agriculture' && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden dark:border-slate-800 dark:bg-slate-900/95"
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsCartOpen(true)}
              className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#14522C] to-emerald-600 px-4 py-2.5 text-white shadow-lg"
            >
              <div className="flex items-center gap-2.5 text-left">
                <ShoppingBag className="h-5 w-5" />
                <div>
                  <p className="text-[11px] font-semibold text-emerald-100">
                    {cartCount} {t.itemsCount} • {formatWeight(cartWeight)}
                  </p>
                  <p className="text-sm font-extrabold tabular-nums">
                    {STORE_CONFIG.currencySymbol}
                    {cartTotal.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-extrabold text-slate-950">
                <MessageCircle className="h-4 w-4" />
                {t.cart} →
              </span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Order Placed Confirmation Toast */}
      <AnimatePresence>
        {orderPlacedToast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xl"
          >
            <CheckCircle2 className="h-5 w-5 text-[#25D366]" />
            <span>{t.orderSuccessToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart & WhatsApp Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        mode={mode}
        lines={resolvedLines}
        onUpdateQty={handleUpdateQty}
        onClearCart={handleClearModeCart}
        onOrderPlaced={handleOrderPlaced}
        storeConfig={storeConfig}
        lang={lang}
        t={t}
      />

      {/* Owner / Admin Catalog Manager */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        unlocked={isAdminUnlocked}
        onUnlock={() => setIsAdminUnlocked(true)}
        onLock={() => {
          setIsAdminUnlocked(false);
          if (activeView === 'agriculture') {
            setActiveView(mode);
          }
        }}
        onOpenFullAgriculture={() => {
          setActiveView('agriculture');
          setIsAdminOpen(false);
        }}
        vegetables={vegetables}
        onSaveVegetables={setVegetables}
        onResetDefaults={() => {
          localStorage.removeItem(CATALOG_STORAGE_KEY);
          localStorage.removeItem(STORE_SETTINGS_KEY);
          setVegetables(VEGETABLES);
          setStoreConfig(STORE_CONFIG);
        }}
        storeConfig={storeConfig}
        onSaveStoreConfig={setStoreConfig}
        orderHistory={orderHistory}
        onClearOrderHistory={() => setOrderHistory([])}
        onLoadDemoOrders={handleLoadDemoOrders}
      />

      {/* Interactive "How to Order" Video Walkthrough */}
      {activeView !== 'agriculture' && <HowToOrderVideo lang={lang} t={t} />}

      {/* CEO & Direct Customer Care */}
      <CeoSupportSection t={t} />

      {/* Scroll to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll to top"
            className={`fixed right-3 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg hover:bg-slate-800 sm:right-5 sm:bottom-6 sm:h-11 sm:w-11 dark:bg-slate-800 ${
              cartCount > 0 ? 'bottom-24' : 'bottom-4'
            }`}
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Static FAQ & Rate Assistant Chatbot */}
      <StaticChatbot
        vegetables={vegetables}
        mode={mode}
        lang={lang}
        t={t}
        hasMobileCartBar={cartCount > 0}
      />

      {/* Footer */}
      <Footer
        onSelectMode={(nextMode) => {
          setMode(nextMode);
          setActiveView(nextMode);
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        t={t}
      />
    </div>
  );
}

export default App;
