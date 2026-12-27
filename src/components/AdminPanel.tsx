import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Check,
  Copy,
  Delete,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Lock,
  Mail,
  Megaphone,
  MessageCircle,
  Package,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sprout,
  Maximize2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORIES, STORE_CONFIG } from '../config/storeConfig';
import { SmartAgricultureSuite } from './agriculture/SmartAgricultureSuite';
import type {
  CategoryId,
  OrderRecord,
  PackOption,
  StoreConfig,
  VegetableItem,
} from '../types/store';
import {
  buildRateListWhatsAppMessage,
  formatWeight,
  getWhatsAppUrl,
} from '../utils/whatsapp';

type AdminTab = 'overview' | 'sales' | 'catalog' | 'broadcast' | 'settings';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  unlocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  onOpenFullAgriculture: () => void;
  vegetables: VegetableItem[];
  onSaveVegetables: (next: VegetableItem[]) => void;
  onResetDefaults: () => void;
  storeConfig: StoreConfig;
  onSaveStoreConfig: (next: StoreConfig) => void;
  orderHistory: OrderRecord[];
  onClearOrderHistory: () => void;
  onLoadDemoOrders: () => void;
}

const EMPTY_FORM: VegetableItem = {
  id: '',
  name: '',
  localName: '',
  category: 'daily',
  emoji: '🥬',
  image: './images/tomato.jpg',
  accentBg: 'bg-emerald-50',
  grade: 'Farm Fresh',
  origin: 'Local Farm Direct',
  harvestNote: 'Picked fresh this morning',
  inStock: true,
  retailPacks: [
    { id: '500g', label: '500 g', weightKg: 0.5, price: 25 },
    { id: '1kg', label: '1 kg', weightKg: 1, price: 48 },
  ],
  wholesalePacks: [
    { id: '10kg', label: '10 kg Bag', weightKg: 10, price: 380 },
    { id: '25kg', label: '25 kg Crate', weightKg: 25, price: 900 },
  ],
};

export function AdminPanel({
  isOpen,
  onClose,
  unlocked,
  onUnlock,
  onLock,
  onOpenFullAgriculture,
  vegetables,
  onSaveVegetables,
  onResetDefaults,
  storeConfig,
  onSaveStoreConfig,
  orderHistory,
  onClearOrderHistory,
  onLoadDemoOrders,
}: AdminPanelProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinShakeKey, setPinShakeKey] = useState(0);
  const [adminSection, setAdminSection] = useState<'store' | 'agriculture'>('store');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<VegetableItem | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [broadcastNote, setBroadcastNote] = useState(
    'Fresh 5:30 AM harvest is ready! Order early for guaranteed morning slots.',
  );
  const [broadcastMode, setBroadcastMode] = useState<'retail' | 'wholesale'>('retail');
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  // Sales Calculations Summary
  const totalOrdersCount = orderHistory.length;
  const totalRevenue = orderHistory.reduce((s, o) => s + o.totalAmount, 0);
  const totalWeightSold = orderHistory.reduce((s, o) => s + o.totalWeightKg, 0);
  const totalPacksSold = orderHistory.reduce(
    (s, o) => s + o.items.reduce((isum, i) => isum + i.quantity, 0),
    0,
  );
  const retailRevenue = orderHistory
    .filter((o) => o.mode === 'retail')
    .reduce((s, o) => s + o.totalAmount, 0);
  const wholesaleRevenue = orderHistory
    .filter((o) => o.mode === 'wholesale')
    .reduce((s, o) => s + o.totalAmount, 0);

  const productSalesMap = new Map<
    string,
    {
      name: string;
      packs: number;
      weightKg: number;
      retailRev: number;
      wholesaleRev: number;
      totalRev: number;
    }
  >();

  for (const order of orderHistory) {
    for (const item of order.items) {
      const existing = productSalesMap.get(item.productId) ?? {
        name: item.name,
        packs: 0,
        weightKg: 0,
        retailRev: 0,
        wholesaleRev: 0,
        totalRev: 0,
      };
      existing.packs += item.quantity;
      existing.weightKg = Number((existing.weightKg + item.weightKg).toFixed(2));
      if (order.mode === 'retail') {
        existing.retailRev += item.lineTotal;
      } else {
        existing.wholesaleRev += item.lineTotal;
      }
      existing.totalRev += item.lineTotal;
      productSalesMap.set(item.productId, existing);
    }
  }

  const productSalesRows = Array.from(productSalesMap.values()).sort(
    (a, b) => b.totalRev - a.totalRev,
  );

  const buildEmailReportText = () => {
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const breakdownLines =
      productSalesRows.length === 0
        ? ['No products sold yet.']
        : productSalesRows.map(
            (r, idx) =>
              `${idx + 1}. ${r.name} — ${r.packs} packs | ${formatWeight(r.weightKg)} | Retail: ${storeConfig.currencySymbol}${r.retailRev.toLocaleString('en-IN')} | Wholesale: ${storeConfig.currencySymbol}${r.wholesaleRev.toLocaleString('en-IN')} | Total: ${storeConfig.currencySymbol}${r.totalRev.toLocaleString('en-IN')}`,
          );

    return [
      `${storeConfig.storeName} — Sales & Inventory Summary Report`,
      `Generated on: ${today}`,
      `==================================================`,
      `OVERALL SUMMARY`,
      `• Total Orders: ${totalOrdersCount}`,
      `• Total Packs Sold: ${totalPacksSold}`,
      `• Total Weight Sold: ${formatWeight(totalWeightSold)}`,
      `• Home Retail Revenue: ${storeConfig.currencySymbol}${retailRevenue.toLocaleString('en-IN')}`,
      `• Veg Market / Wholesale Revenue: ${storeConfig.currencySymbol}${wholesaleRevenue.toLocaleString('en-IN')}`,
      `• Grand Total Revenue: ${storeConfig.currencySymbol}${totalRevenue.toLocaleString('en-IN')}`,
      ``,
      `PRODUCT-WISE BREAKDOWN`,
      `--------------------------------------------------`,
      ...breakdownLines,
      `--------------------------------------------------`,
      `Report generated from ${storeConfig.storeName} Admin Console.`,
    ].join('\n');
  };

  const handleEmailReport = () => {
    const today = new Date().toLocaleDateString('en-IN');
    const subject = `${storeConfig.storeName} Sales Report (${today}) — ${storeConfig.currencySymbol}${totalRevenue.toLocaleString('en-IN')}`;
    const body = buildEmailReportText();
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      storeConfig.ceo.email,
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadCsv = () => {
    const header = 'Product,Packs Sold,Weight (kg),Retail Revenue,Wholesale Revenue,Total Revenue\n';
    const rows = productSalesRows
      .map(
        (r) =>
          `"${r.name}",${r.packs},${r.weightKg},${r.retailRev},${r.wholesaleRev},${r.totalRev}`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `luckybasket-sales-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyReport = async () => {
    await navigator.clipboard.writeText(buildEmailReportText());
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  const inStockCount = vegetables.filter((v) => v.inStock).length;
  const soldOutCount = vegetables.length - inStockCount;
  const organicCount = vegetables.filter((v) => v.grade === 'Organic').length;

  const filtered = vegetables.filter((v) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      v.name.toLowerCase().includes(q) ||
      (v.localName && v.localName.toLowerCase().includes(q)) ||
      v.category.toLowerCase().includes(q)
    );
  });

  const verifyPin = (candidate: string) => {
    if (candidate.trim() === storeConfig.adminPin) {
      onUnlock();
      setPinInput('');
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Please try again.');
      setPinShakeKey((k) => k + 1);
    }
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    verifyPin(pinInput);
  };

  const expectedPinLength = Math.max(4, storeConfig.adminPin.length);

  const handlePinDigit = (digit: string) => {
    const base = pinError ? '' : pinInput;
    if (base.length >= 6) return;
    const next = `${base}${digit}`;
    setPinInput(next);
    setPinError('');
    if (next === storeConfig.adminPin) {
      verifyPin(next);
    } else if (next.length === expectedPinLength) {
      setPinError('Incorrect PIN. Tap Clear or try again.');
      setPinShakeKey((k) => k + 1);
    }
  };

  const handlePinBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setPinError('');
  };

  const toggleSoldOut = (id: string) => {
    onSaveVegetables(
      vegetables.map((v) => (v.id === id ? { ...v, inStock: !v.inStock } : v)),
    );
  };

  const handleQuickPriceChange = (
    id: string,
    packType: 'retailPacks' | 'wholesalePacks',
    newPrice: number,
  ) => {
    const safePrice = Math.max(1, Math.round(newPrice || 0));
    onSaveVegetables(
      vegetables.map((v) => {
        if (v.id !== id) return v;
        const packs = v[packType].map((p, idx) =>
          idx === 0 ? { ...p, price: safePrice } : p,
        );
        return { ...v, [packType]: packs };
      }),
    );
  };

  const handleDelete = (id: string) => {
    onSaveVegetables(vegetables.filter((v) => v.id !== id));
    if (editingItem?.id === id) {
      setEditingItem(null);
    }
  };

  const startAddNew = () => {
    setActiveTab('catalog');
    setIsNewItem(true);
    setEditingItem({
      ...EMPTY_FORM,
      id: `veg-${Date.now()}`,
      retailPacks: EMPTY_FORM.retailPacks.map((p) => ({ ...p })),
      wholesalePacks: EMPTY_FORM.wholesalePacks.map((p) => ({ ...p })),
    });
  };

  const startEdit = (item: VegetableItem) => {
    setActiveTab('catalog');
    setIsNewItem(false);
    setEditingItem({
      ...item,
      retailPacks: item.retailPacks.map((p) => ({ ...p })),
      wholesalePacks: item.wholesalePacks.map((p) => ({ ...p })),
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingItem) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingItem({ ...editingItem, image: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const updatePackField = (
    packType: 'retailPacks' | 'wholesalePacks',
    index: number,
    field: keyof PackOption,
    value: string,
  ) => {
    if (!editingItem) return;
    const updated = editingItem[packType].map((p, idx) => {
      if (idx !== index) return p;
      if (field === 'price' || field === 'weightKg') {
        return { ...p, [field]: Math.max(0, Number(value) || 0) };
      }
      return { ...p, [field]: value };
    });
    setEditingItem({ ...editingItem, [packType]: updated });
  };

  const addPackRow = (packType: 'retailPacks' | 'wholesalePacks') => {
    if (!editingItem) return;
    const nextPack: PackOption =
      packType === 'retailPacks'
        ? { id: `pack-${Date.now()}`, label: '1 kg', weightKg: 1, price: 40 }
        : { id: `bulk-${Date.now()}`, label: '10 kg Bag', weightKg: 10, price: 350 };
    setEditingItem({
      ...editingItem,
      [packType]: [...editingItem[packType], nextPack],
    });
  };

  const removePackRow = (
    packType: 'retailPacks' | 'wholesalePacks',
    index: number,
  ) => {
    if (!editingItem || editingItem[packType].length <= 1) return;
    setEditingItem({
      ...editingItem,
      [packType]: editingItem[packType].filter((_, idx) => idx !== index),
    });
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name.trim()) return;

    if (isNewItem) {
      onSaveVegetables([editingItem, ...vegetables]);
    } else {
      onSaveVegetables(
        vegetables.map((v) => (v.id === editingItem.id ? editingItem : v)),
      );
    }
    setEditingItem(null);
    setIsNewItem(false);
  };

  const handleCopyConfig = async () => {
    await navigator.clipboard.writeText(JSON.stringify(vegetables, null, 2));
    setCopiedConfig(true);
    setTimeout(() => setCopiedConfig(false), 2500);
  };

  const broadcastText = `${broadcastNote}\n\n${buildRateListWhatsAppMessage(
    vegetables,
    broadcastMode,
  )}`;

  const tabs: { id: AdminTab; label: string; shortLabel: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Overview & Quick Prices', shortLabel: 'Prices', icon: BarChart3 },
    { id: 'sales', label: 'Sales & Email Report', shortLabel: 'Sales', icon: FileSpreadsheet },
    { id: 'catalog', label: 'Catalog & Stock', shortLabel: 'Catalog', icon: Package },
    { id: 'broadcast', label: 'WhatsApp Broadcast', shortLabel: 'Broadcast', icon: Megaphone },
    { id: 'settings', label: 'Store Settings', shortLabel: 'Settings', icon: Settings },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="admin-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-0 backdrop-blur-xs sm:p-3 lg:p-4"
        >
          <motion.div
            key="admin-modal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[100dvh] w-full max-w-7xl flex-col overflow-hidden rounded-none bg-white shadow-2xl sm:h-[94dvh] sm:max-h-[96dvh] sm:rounded-3xl dark:bg-slate-900 dark:text-slate-100"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 sm:px-5 sm:py-3.5 dark:border-slate-800 dark:bg-slate-800/70">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#14522C] to-emerald-600 text-white shadow-xs sm:h-10 sm:w-10">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-extrabold text-slate-900 sm:text-lg dark:text-white">
                    LB Admin
                  </h2>
                  <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                    Switch between Store Admin and Smart Agriculture operations
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:order-3">
                {unlocked && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null);
                      setAdminSection('store');
                      onLock();
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <Lock className="h-3 w-3" />
                    <span>Lock</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Primary Mode Switch inside Admin Screen: LB Admin | Smart Agriculture */}
              {unlocked && (
                <div
                  className="grid w-full grid-cols-2 items-center rounded-xl border border-slate-200 bg-slate-200/75 p-0.5 sm:order-2 sm:inline-flex sm:w-auto dark:border-slate-700 dark:bg-slate-900"
                  role="group"
                  aria-label="Switch between LB Admin and Smart Agriculture"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null);
                      setAdminSection('store');
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                      adminSection === 'store'
                        ? 'bg-white text-[#1B6B3A] shadow-xs dark:bg-slate-700 dark:text-emerald-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    <Settings className="h-3.5 w-3.5 shrink-0" />
                    <span>LB Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null);
                      setAdminSection('agriculture');
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                      adminSection === 'agriculture'
                        ? 'bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-800 text-white shadow-xs'
                        : 'text-teal-800 hover:bg-white/60 dark:text-teal-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Sprout
                      className={`h-3.5 w-3.5 shrink-0 ${
                        adminSection === 'agriculture' ? 'text-amber-300' : 'text-teal-700 dark:text-teal-300'
                      }`}
                    />
                    <span>Smart Agriculture</span>
                  </button>
                </div>
              )}
            </div>

            {!unlocked ? (
              <div className="flex flex-1 items-start justify-center overflow-y-auto bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 p-3 sm:items-center sm:p-8 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900">
                <div className="my-auto grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl sm:rounded-3xl lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
                  {/* Compact Mobile Summary Strip */}
                  <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-900 px-4 py-3 text-xs text-white lg:hidden">
                    <span className="font-extrabold">LB Admin Security</span>
                    <span className="rounded-lg bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                      {vegetables.length} Items • 10 Farm Modules
                    </span>
                  </div>
                  {/* Left Interactive Overview Panel */}
                  <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-900 p-7 text-white lg:col-span-5 lg:flex">
                    <motion.div
                      animate={{ scale: [1, 1.12, 1], opacity: [0.2, 0.32, 0.2] }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                      className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-amber-300/30 blur-3xl"
                    />
                    <div className="relative z-10">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-xs">
                        <Sparkles className="h-3.5 w-3.5" />
                        Owner Control Center
                      </span>
                      <h3 className="mt-4 text-2xl font-extrabold leading-tight">
                        LB Admin &amp; Smart Farm
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-200">
                        Enter your security PIN to manage daily vegetable rates, stock status, Gmail sales reports, and Smart Agriculture farm plots.
                      </p>

                      <div className="mt-6 space-y-2.5">
                        {[
                          { icon: BarChart3, label: 'Quick Price & Stock Updates', count: `${vegetables.length} items` },
                          { icon: Sprout, label: 'Smart Agriculture & Harvest Tracker', count: '10 modules' },
                          { icon: FileSpreadsheet, label: 'Sales Analytics & Gmail Reports', count: `${totalOrdersCount} orders` },
                          { icon: Settings, label: 'UPI, Store & PIN Settings', count: 'Configured' },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/8 px-3.5 py-2.5 text-xs backdrop-blur-xs"
                          >
                            <span className="flex items-center gap-2 font-semibold">
                              <item.icon className="h-4 w-4 text-emerald-300" />
                              {item.label}
                            </span>
                            <span className="rounded-lg bg-white/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                              {item.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="relative z-10 mt-6 border-t border-white/15 pt-4 text-[11px] text-slate-300">
                      <p className="font-bold text-white">{storeConfig.ceo.name}</p>
                      <p>{storeConfig.ceo.title} • {storeConfig.displayPhone}</p>
                    </div>
                  </div>

                  {/* Right Interactive PIN Keypad & Visual Slots */}
                  <form
                    onSubmit={handleUnlock}
                    className="flex flex-col items-center justify-center p-5 text-center sm:p-8 lg:col-span-7"
                  >
                    <motion.div
                      key={pinShakeKey}
                      animate={
                        pinError
                          ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
                          : { scale: [0.95, 1] }
                      }
                      transition={{ duration: 0.35 }}
                      className={`mb-3 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm transition-colors ${
                        pinError
                          ? 'bg-red-50 text-red-600 ring-2 ring-red-200 dark:bg-red-950/60 dark:text-red-400'
                          : 'bg-gradient-to-br from-[#14522C] to-teal-600 text-white'
                      }`}
                    >
                      <KeyRound className="h-6 w-6" />
                    </motion.div>

                    <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
                      Enter Admin PIN
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Default PIN:{' '}
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-extrabold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                          {STORE_CONFIG.adminPin}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowPin((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        {showPin ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        {showPin ? 'Hide' : 'Show'}
                      </button>
                    </div>

                    {/* Visual Animated PIN Digit Boxes */}
                    <motion.div
                      key={`dots-${pinShakeKey}`}
                      animate={pinError ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                      transition={{ duration: 0.3 }}
                      className="mt-5 flex items-center justify-center gap-2.5"
                    >
                      {Array.from({ length: expectedPinLength }).map((_, idx) => {
                        const char = pinInput[idx];
                        const isActive = idx === pinInput.length && !pinError;
                        return (
                          <motion.div
                            key={idx}
                            animate={char ? { scale: [0.85, 1.08, 1] } : { scale: 1 }}
                            transition={{ duration: 0.18 }}
                            className={`flex h-12 w-11 items-center justify-center rounded-2xl border-2 text-lg font-extrabold transition sm:h-13 sm:w-12 ${
                              pinError
                                ? 'border-red-400 bg-red-50/70 text-red-700 dark:border-red-700 dark:bg-red-950/40 dark:text-red-300'
                                : char
                                  ? 'border-[#1B6B3A] bg-emerald-50 text-[#14522C] shadow-xs dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                                  : isActive
                                    ? 'border-indigo-400 bg-indigo-50/50 dark:border-indigo-500 dark:bg-slate-800'
                                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60'
                            }`}
                          >
                            {char ? (
                              showPin ? (
                                char
                              ) : (
                                <span className="h-3 w-3 rounded-full bg-current" />
                              )
                            ) : (
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                            )}
                          </motion.div>
                        );
                      })}
                    </motion.div>

                    {/* Keyboard Input (Always works with typing/paste as well) */}
                    <input
                      type={showPin ? 'text' : 'password'}
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => {
                        const clean = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setPinInput(clean);
                        setPinError('');
                        if (clean === storeConfig.adminPin) {
                          verifyPin(clean);
                        }
                      }}
                      placeholder="Type PIN or tap keypad"
                      aria-label="Enter Admin PIN"
                      autoFocus
                      className="mt-3 w-52 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-center text-xs font-semibold tracking-wider text-slate-700 outline-none focus:border-[#1B6B3A] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    />

                    {pinError && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2 text-xs font-bold text-red-600 dark:text-red-400"
                      >
                        {pinError}
                      </motion.p>
                    )}

                    {/* Interactive Tactile Number Keypad */}
                    <div className="mt-4 grid w-full max-w-[260px] grid-cols-3 gap-2">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                        <motion.button
                          key={digit}
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => handlePinDigit(digit)}
                          className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-base font-extrabold text-slate-800 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-emerald-600 dark:hover:bg-slate-700"
                        >
                          {digit}
                        </motion.button>
                      ))}
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => {
                          setPinInput('');
                          setPinError('');
                        }}
                        className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-600 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                      >
                        Clear
                      </motion.button>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.92 }}
                        onClick={() => handlePinDigit('0')}
                        className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-base font-extrabold text-slate-800 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-emerald-600 dark:hover:bg-slate-700"
                      >
                        0
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={handlePinBackspace}
                        aria-label="Backspace"
                        className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
                      >
                        <Delete className="h-4 w-4" />
                      </motion.button>
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      className="mt-4 flex w-full max-w-[260px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#14522C] via-[#1B6B3A] to-teal-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:shadow-lg"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Unlock Admin Console
                    </motion.button>
                  </form>
                </div>
              </div>
            ) : (
              <>
                {adminSection === 'agriculture' ? (
                  /* Smart Agriculture Workspace Inside Admin Screen */
                  <div className="flex-1 space-y-3 overflow-y-auto p-3.5 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-200/80 bg-indigo-50/50 px-3.5 py-2.5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                        <Sprout className="h-4 w-4 text-teal-700 dark:text-teal-300" />
                        <span>Smart Agriculture — Farm &amp; Crop Operations</span>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenFullAgriculture}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-800 px-3 py-1.5 text-xs font-bold text-white hover:opacity-95"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        Open Full Page
                      </button>
                    </div>
                    <SmartAgricultureSuite storeConfig={storeConfig} />
                  </div>
                ) : (
                  <>
                {/* Navigation Tabs — All 5 Visible Without Horizontal Scrolling */}
                <div className="grid grid-cols-3 gap-1.5 border-b border-slate-200 bg-white px-3 py-2 sm:flex sm:flex-wrap sm:px-5 sm:py-2.5 dark:border-slate-800 dark:bg-slate-900">
                  {tabs.map((t) => {
                    const active = activeTab === t.id && !editingItem;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setEditingItem(null);
                          setActiveTab(t.id);
                        }}
                        className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-bold transition sm:justify-start sm:px-3.5 sm:py-2 sm:text-xs ${
                          active
                            ? 'bg-[#1B6B3A] text-white shadow-xs'
                            : 'bg-slate-100/70 text-slate-600 hover:bg-slate-100 sm:bg-transparent dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800 sm:dark:bg-transparent'
                        }`}
                      >
                        <t.icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate sm:hidden">{t.shortLabel}</span>
                        <span className="hidden sm:inline">{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Screen Content */}
                {editingItem ? (
                  /* Add / Edit Vegetable Form */
                  <form
                    onSubmit={handleSaveForm}
                    className="flex-1 space-y-4 overflow-y-auto p-3.5 sm:space-y-5 sm:p-6"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {isNewItem ? 'Add New Vegetable' : `Edit: ${editingItem.name}`}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingItem(null)}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        ← Back to List
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Vegetable Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingItem.name}
                          onChange={(e) =>
                            setEditingItem({ ...editingItem, name: e.target.value })
                          }
                          placeholder="e.g., Ridge Gourd"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Local Name / Subtitle
                        </label>
                        <input
                          type="text"
                          value={editingItem.localName ?? ''}
                          onChange={(e) =>
                            setEditingItem({ ...editingItem, localName: e.target.value })
                          }
                          placeholder="e.g., Turai / Heerekai"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Category
                        </label>
                        <select
                          value={editingItem.category}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              category: e.target.value as Exclude<CategoryId, 'all'>,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                          {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Grade Badge
                        </label>
                        <select
                          value={editingItem.grade}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              grade: e.target.value as VegetableItem['grade'],
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                          <option value="Grade A">Grade A</option>
                          <option value="Farm Fresh">Farm Fresh</option>
                          <option value="Organic">Organic</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Farm / Origin
                        </label>
                        <input
                          type="text"
                          value={editingItem.origin}
                          onChange={(e) =>
                            setEditingItem({ ...editingItem, origin: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Availability Status
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingItem({
                              ...editingItem,
                              inStock: !editingItem.inStock,
                            })
                          }
                          className={`w-full rounded-xl border px-3 py-2 text-sm font-bold transition ${
                            editingItem.inStock
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : 'border-red-300 bg-red-50 text-red-700'
                          }`}
                        >
                          {editingItem.inStock ? '✓ In Stock' : '✕ Marked Sold Out'}
                        </button>
                      </div>
                    </div>

                    {/* Image URL + File Upload */}
                    <div className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="sm:col-span-2">
                        <img
                          src={editingItem.image}
                          alt="Preview"
                          className="h-20 w-full rounded-xl border border-slate-200 bg-white object-cover dark:border-slate-700"
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Image Path or URL
                        </label>
                        <input
                          type="text"
                          value={editingItem.image}
                          onChange={(e) =>
                            setEditingItem({ ...editingItem, image: e.target.value })
                          }
                          placeholder="/images/tomato.jpg or https://..."
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Or Upload Photo
                        </label>
                        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-400 bg-white px-3 py-2 text-xs font-semibold text-[#1B6B3A] hover:bg-emerald-50 dark:bg-slate-800 dark:text-emerald-300">
                          <Upload className="h-4 w-4" />
                          <span>Choose Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Retail & Wholesale Packs */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      {(['retailPacks', 'wholesalePacks'] as const).map((packType) => (
                        <div
                          key={packType}
                          className="rounded-2xl border border-slate-200 p-4 space-y-3 dark:border-slate-800"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                              {packType === 'retailPacks'
                                ? 'Home Retail Packs & Prices'
                                : 'Veg Market / Wholesale Packs & Prices'}
                            </h4>
                            <button
                              type="button"
                              onClick={() => addPackRow(packType)}
                              className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-[#1B6B3A] hover:bg-emerald-100"
                            >
                              + Pack
                            </button>
                          </div>
                          {editingItem[packType].map((pack, idx) => (
                            <div key={pack.id} className="grid grid-cols-12 items-center gap-2">
                              <input
                                type="text"
                                value={pack.label}
                                onChange={(e) =>
                                  updatePackField(packType, idx, 'label', e.target.value)
                                }
                                placeholder="Label (e.g. 1 kg)"
                                className="col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                              />
                              <input
                                type="number"
                                step="0.05"
                                min="0.05"
                                value={pack.weightKg}
                                onChange={(e) =>
                                  updatePackField(packType, idx, 'weightKg', e.target.value)
                                }
                                placeholder="kg"
                                title="Weight in kg"
                                className="col-span-3 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                              />
                              <input
                                type="number"
                                min="1"
                                value={pack.price}
                                onChange={(e) =>
                                  updatePackField(packType, idx, 'price', e.target.value)
                                }
                                placeholder="Price"
                                title="Price"
                                className="col-span-3 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                              />
                              <button
                                type="button"
                                onClick={() => removePackRow(packType, idx)}
                                disabled={editingItem[packType].length <= 1}
                                className="col-span-1 flex justify-center text-slate-400 hover:text-red-600 disabled:opacity-30"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setEditingItem(null)}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-[#1B6B3A] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#14522C]"
                      >
                        {isNewItem ? 'Add Vegetable to Store' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                ) : activeTab === 'overview' ? (
                  /* TAB 1: Overview & Bulk Morning Price Editor */
                  <div className="flex-1 overflow-y-auto p-5 space-y-5">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        { label: 'Total Vegetables', val: vegetables.length, tone: 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white' },
                        { label: 'In Stock Today', val: inStockCount, tone: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' },
                        { label: 'Marked Sold Out', val: soldOutCount, tone: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300' },
                        { label: 'Organic Produce', val: organicCount, tone: 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300' },
                      ].map((kpi) => (
                        <div key={kpi.label} className={`rounded-2xl p-3.5 ${kpi.tone}`}>
                          <p className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
                            {kpi.label}
                          </p>
                          <p className="mt-1 text-2xl font-extrabold tabular-nums">{kpi.val}</p>
                        </div>
                      ))}
                    </div>

                    {/* Quick Morning Price & Stock Sheet */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            Morning Quick Price &amp; Stock Editor
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Update base retail/wholesale prices inline or flip Sold Out in 1 click
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={startAddNew}
                          className="flex items-center gap-1 rounded-xl bg-[#1B6B3A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#14522C]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          New Vegetable
                        </button>
                      </div>

                      {/* Mobile Stacked Price & Stock Cards (No horizontal scroll) */}
                      <div className="divide-y divide-slate-100 sm:hidden dark:divide-slate-800">
                        {vegetables.map((v) => {
                          const rPack = v.retailPacks[0];
                          const wPack = v.wholesalePacks[0];
                          return (
                            <div key={`mob-ov-${v.id}`} className="space-y-2.5 p-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                  {v.name}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleSoldOut(v.id)}
                                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                    v.inStock
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-red-600 text-white'
                                  }`}
                                >
                                  {v.inStock ? 'In Stock' : 'Sold Out'}
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                {rPack && (
                                  <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-2 dark:border-slate-700 dark:bg-slate-800/60">
                                    <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                      Retail / {rPack.label}
                                    </span>
                                    <div className="mt-1 flex items-center gap-1">
                                      <span>{storeConfig.currencySymbol}</span>
                                      <input
                                        type="number"
                                        min="1"
                                        value={rPack.price}
                                        onChange={(e) =>
                                          handleQuickPriceChange(
                                            v.id,
                                            'retailPacks',
                                            Number(e.target.value),
                                          )
                                        }
                                        className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold tabular-nums dark:border-slate-600 dark:bg-slate-900"
                                      />
                                    </div>
                                  </label>
                                )}
                                {wPack && (
                                  <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-2 dark:border-slate-700 dark:bg-slate-800/60">
                                    <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                      Bulk / {wPack.label}
                                    </span>
                                    <div className="mt-1 flex items-center gap-1">
                                      <span>{storeConfig.currencySymbol}</span>
                                      <input
                                        type="number"
                                        min="1"
                                        value={wPack.price}
                                        onChange={(e) =>
                                          handleQuickPriceChange(
                                            v.id,
                                            'wholesalePacks',
                                            Number(e.target.value),
                                          )
                                        }
                                        className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold tabular-nums dark:border-slate-600 dark:bg-slate-900"
                                      />
                                    </div>
                                  </label>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Desktop Table */}
                      <div className="hidden overflow-x-auto sm:block">
                        <table className="w-full min-w-[600px] text-left text-xs">
                          <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                            <tr>
                              <th className="px-4 py-2.5">Vegetable</th>
                              <th className="px-3 py-2.5">Base Retail Price</th>
                              <th className="px-3 py-2.5">Base Wholesale Price</th>
                              <th className="px-4 py-2.5 text-right">Stock Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {vegetables.map((v) => {
                              const rPack = v.retailPacks[0];
                              const wPack = v.wholesalePacks[0];
                              return (
                                <tr key={v.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                                    {v.name}
                                  </td>
                                  <td className="px-3 py-2.5">
                                    {rPack && (
                                      <div className="flex items-center gap-1.5">
                                        <span>{storeConfig.currencySymbol}</span>
                                        <input
                                          type="number"
                                          min="1"
                                          value={rPack.price}
                                          onChange={(e) =>
                                            handleQuickPriceChange(
                                              v.id,
                                              'retailPacks',
                                              Number(e.target.value),
                                            )
                                          }
                                          className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold tabular-nums dark:border-slate-700 dark:bg-slate-800"
                                        />
                                        <span className="text-slate-500">/ {rPack.label}</span>
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-3 py-2.5">
                                    {wPack && (
                                      <div className="flex items-center gap-1.5">
                                        <span>{storeConfig.currencySymbol}</span>
                                        <input
                                          type="number"
                                          min="1"
                                          value={wPack.price}
                                          onChange={(e) =>
                                            handleQuickPriceChange(
                                              v.id,
                                              'wholesalePacks',
                                              Number(e.target.value),
                                            )
                                          }
                                          className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold tabular-nums dark:border-slate-700 dark:bg-slate-800"
                                        />
                                        <span className="text-slate-500">/ {wPack.label}</span>
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-4 py-2.5 text-right">
                                    <button
                                      type="button"
                                      onClick={() => toggleSoldOut(v.id)}
                                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                        v.inStock
                                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                          : 'bg-red-600 text-white hover:bg-red-700'
                                      }`}
                                    >
                                      {v.inStock ? 'In Stock' : 'Sold Out'}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                  /* TAB 2: Sales Summary & Email Report */
                ) : activeTab === 'sales' ? (
                  <div className="flex-1 overflow-y-auto p-5 space-y-5">
                    {/* Action Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          Products Sold &amp; Revenue Calculations
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Tracks WhatsApp orders placed in this browser &amp; emails summary to{' '}
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {storeConfig.ceo.email}
                          </span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleEmailReport}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B6B3A] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#14522C]"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Generate &amp; Email Report
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadCsv}
                          disabled={productSalesRows.length === 0}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <Download className="h-3.5 w-3.5" />
                          CSV
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyReport}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {copiedReport ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* KPI Summary Cards */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-2xl bg-slate-100 p-3.5 dark:bg-slate-800">
                        <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                          Total Orders
                        </p>
                        <p className="mt-1 text-2xl font-extrabold tabular-nums">
                          {totalOrdersCount}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-emerald-50 p-3.5 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
                        <p className="text-[11px] font-semibold uppercase opacity-80">
                          Packs Sold
                        </p>
                        <p className="mt-1 text-2xl font-extrabold tabular-nums">
                          {totalPacksSold}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-amber-50 p-3.5 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                        <p className="text-[11px] font-semibold uppercase opacity-80">
                          Total Weight
                        </p>
                        <p className="mt-1 text-2xl font-extrabold tabular-nums">
                          {formatWeight(totalWeightSold)}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#1B6B3A] p-3.5 text-white">
                        <p className="text-[11px] font-semibold uppercase text-emerald-100">
                          Grand Revenue
                        </p>
                        <p className="mt-1 text-2xl font-extrabold tabular-nums">
                          {storeConfig.currencySymbol}
                          {totalRevenue.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {/* Retail vs Wholesale Split */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs dark:border-slate-800">
                        <span className="font-semibold text-slate-600 dark:text-slate-400">
                          Home Retail Revenue
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 tabular-nums dark:text-white">
                          {storeConfig.currencySymbol}
                          {retailRevenue.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs dark:border-slate-800">
                        <span className="font-semibold text-slate-600 dark:text-slate-400">
                          Veg Market / Wholesale Revenue
                        </span>
                        <span className="text-sm font-extrabold text-amber-600 tabular-nums dark:text-amber-400">
                          {storeConfig.currencySymbol}
                          {wholesaleRevenue.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {/* Product-Wise Breakdown Table */}
                    {productSalesRows.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                          No orders recorded yet in this browser.
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Place a test order via WhatsApp or load sample sales data to preview calculations &amp; email reports.
                        </p>
                        <button
                          type="button"
                          onClick={onLoadDemoOrders}
                          className="mt-3 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-[#1B6B3A] hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                        >
                          Load Sample Sales Data
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              Product-Wise Sales Breakdown
                            </span>
                            <button
                              type="button"
                              onClick={onClearOrderHistory}
                              className="text-xs font-semibold text-red-600 hover:underline"
                            >
                              Clear Sales Log
                            </button>
                          </div>
                          {/* Mobile Stacked Sales Cards */}
                          <div className="divide-y divide-slate-100 sm:hidden dark:divide-slate-800">
                            {productSalesRows.map((row) => (
                              <div key={`mob-sale-${row.name}`} className="p-3 text-xs space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-900 dark:text-slate-100">
                                    {row.name}
                                  </span>
                                  <span className="font-extrabold text-[#1B6B3A] tabular-nums dark:text-emerald-400">
                                    {storeConfig.currencySymbol}
                                    {row.totalRev.toLocaleString('en-IN')}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {row.packs} packs • {formatWeight(row.weightKg)} • Retail:{' '}
                                  {storeConfig.currencySymbol}
                                  {row.retailRev} • Bulk: {storeConfig.currencySymbol}
                                  {row.wholesaleRev}
                                </p>
                              </div>
                            ))}
                          </div>

                          {/* Desktop Sales Table */}
                          <div className="hidden overflow-x-auto sm:block">
                            <table className="w-full min-w-[540px] text-left text-xs">
                              <thead className="border-b border-slate-200 bg-slate-50/60 text-[11px] font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                                <tr>
                                  <th className="px-4 py-2.5">Vegetable</th>
                                  <th className="px-3 py-2.5">Packs Sold</th>
                                  <th className="px-3 py-2.5">Weight Sold</th>
                                  <th className="px-3 py-2.5">Retail</th>
                                  <th className="px-3 py-2.5">Wholesale</th>
                                  <th className="px-4 py-2.5 text-right">Total</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {productSalesRows.map((row) => (
                                  <tr key={row.name}>
                                    <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                                      {row.name}
                                    </td>
                                    <td className="px-3 py-2.5 tabular-nums">{row.packs}</td>
                                    <td className="px-3 py-2.5 tabular-nums">
                                      {formatWeight(row.weightKg)}
                                    </td>
                                    <td className="px-3 py-2.5 tabular-nums">
                                      {storeConfig.currencySymbol}
                                      {row.retailRev.toLocaleString('en-IN')}
                                    </td>
                                    <td className="px-3 py-2.5 tabular-nums">
                                      {storeConfig.currencySymbol}
                                      {row.wholesaleRev.toLocaleString('en-IN')}
                                    </td>
                                    <td className="px-4 py-2.5 text-right font-extrabold text-[#1B6B3A] tabular-nums dark:text-emerald-400">
                                      {storeConfig.currencySymbol}
                                      {row.totalRev.toLocaleString('en-IN')}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : activeTab === 'broadcast' ? (
                  /* TAB 3: WhatsApp Morning Rate Broadcast */
                  <div className="flex-1 space-y-4 overflow-y-auto p-3.5 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          Morning Rate List Broadcast
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Send today&apos;s live in-stock vegetable rates to WhatsApp groups or market buyers
                        </p>
                      </div>
                      <div className="flex rounded-xl border border-slate-200 p-0.5 text-xs font-bold dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => setBroadcastMode('retail')}
                          className={`rounded-lg px-3 py-1 ${
                            broadcastMode === 'retail'
                              ? 'bg-[#1B6B3A] text-white'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          Retail Rates
                        </button>
                        <button
                          type="button"
                          onClick={() => setBroadcastMode('wholesale')}
                          className={`rounded-lg px-3 py-1 ${
                            broadcastMode === 'wholesale'
                              ? 'bg-[#D97706] text-white'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          Wholesale Rates
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Custom Greeting / Offer Note
                      </label>
                      <input
                        type="text"
                        value={broadcastNote}
                        onChange={(e) => setBroadcastNote(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>

                    <pre className="max-h-60 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 font-sans text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                      {broadcastText}
                    </pre>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href={getWhatsAppUrl(broadcastText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-[#1ebe5d]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Open Broadcast in WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard.writeText(broadcastText)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copy Broadcast Text
                      </button>
                    </div>
                  </div>
                ) : activeTab === 'settings' ? (
                  /* TAB 4: Store & Order Settings */
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setSettingsSaved(true);
                      setTimeout(() => setSettingsSaved(false), 2500);
                    }}
                    className="flex-1 overflow-y-auto p-5 space-y-4"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Store &amp; Order Configuration
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Update minimum order values, order WhatsApp number, or Admin PIN
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Store Name
                        </label>
                        <input
                          type="text"
                          value={storeConfig.storeName}
                          onChange={(e) =>
                            onSaveStoreConfig({ ...storeConfig, storeName: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Order WhatsApp Number (with country code)
                        </label>
                        <input
                          type="text"
                          value={storeConfig.whatsappNumber}
                          onChange={(e) =>
                            onSaveStoreConfig({
                              ...storeConfig,
                              whatsappNumber: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          UPI ID (for QR &amp; Direct Pay)
                        </label>
                        <input
                          type="text"
                          value={storeConfig.upiId}
                          onChange={(e) =>
                            onSaveStoreConfig({
                              ...storeConfig,
                              upiId: e.target.value,
                            })
                          }
                          placeholder="e.g., 9686134760-2@ybl"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Retail Min Order ({storeConfig.currencySymbol})
                        </label>
                        <input
                          type="number"
                          value={storeConfig.retailMinOrder}
                          onChange={(e) =>
                            onSaveStoreConfig({
                              ...storeConfig,
                              retailMinOrder: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Wholesale Min Order ({storeConfig.currencySymbol})
                        </label>
                        <input
                          type="number"
                          value={storeConfig.wholesaleMinOrder}
                          onChange={(e) =>
                            onSaveStoreConfig({
                              ...storeConfig,
                              wholesaleMinOrder: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Admin PIN
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          value={storeConfig.adminPin}
                          onChange={(e) =>
                            onSaveStoreConfig({ ...storeConfig, adminPin: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold tracking-widest text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>

                      <div className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                        <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
                          Custom UPI QR Photo (Optional — PhonePe / GPay Business / Bank QR)
                        </label>
                        <p className="mb-2 text-[11px] text-slate-500 dark:text-slate-400">
                          Upload your official PhonePe/GPay Business or Bank QR screenshot if apps block dynamic personal UPI links.
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                          {storeConfig.upiQrImage && (
                            <img
                              src={storeConfig.upiQrImage}
                              alt="Uploaded UPI QR"
                              className="h-16 w-16 rounded-xl border border-slate-200 bg-white object-contain p-1"
                            />
                          )}
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">
                            <Upload className="h-3.5 w-3.5" />
                            <span>{storeConfig.upiQrImage ? 'Replace QR Image' : 'Upload QR Image'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === 'string') {
                                    onSaveStoreConfig({
                                      ...storeConfig,
                                      upiQrImage: reader.result,
                                    });
                                  }
                                };
                                reader.readAsDataURL(file);
                              }}
                            />
                          </label>
                          {storeConfig.upiQrImage && (
                            <button
                              type="button"
                              onClick={() =>
                                onSaveStoreConfig({ ...storeConfig, upiQrImage: undefined })
                              }
                              className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              Use Auto QR
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="submit"
                        className="rounded-xl bg-[#1B6B3A] px-5 py-2 text-xs font-bold text-white hover:bg-[#14522C]"
                      >
                        Save Settings
                      </button>
                      {settingsSaved && (
                        <span className="text-xs font-semibold text-emerald-600">
                          ✓ Settings saved!
                        </span>
                      )}
                    </div>
                  </form>
                ) : (
                  /* TAB 2: Full Catalog & Stock Manager */
                  <div className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex flex-col gap-2.5 border-b border-slate-100 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs sm:gap-2">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Total: {vegetables.length}
                        </span>
                        <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                          In Stock: {inStockCount}
                        </span>
                        <span className="rounded-lg bg-red-50 px-2.5 py-1 font-semibold text-red-700">
                          Sold Out: {soldOutCount}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="relative flex-1 sm:flex-none">
                          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                          <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Filter items..."
                            className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 outline-none focus:border-[#1B6B3A] sm:w-44 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={startAddNew}
                          className="flex shrink-0 items-center gap-1 rounded-xl bg-[#1B6B3A] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#14522C]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Item</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-3.5 py-2 sm:px-5 sm:py-3">
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filtered.map((item) => {
                          const retailSample = item.retailPacks[0];
                          const wholesaleSample = item.wholesalePacks[0];
                          return (
                            <div
                              key={item.id}
                              className="flex flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-12 w-14 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                                />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Retail: {storeConfig.currencySymbol}
                                    {retailSample?.price}/{retailSample?.label} • Wholesale:{' '}
                                    {storeConfig.currencySymbol}
                                    {wholesaleSample?.price}/{wholesaleSample?.label}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleSoldOut(item.id)}
                                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                    item.inStock
                                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                      : 'bg-red-600 text-white hover:bg-red-700'
                                  }`}
                                >
                                  {item.inStock ? 'In Stock' : 'Sold Out'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => startEdit(item)}
                                  className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  aria-label={`Delete ${item.name}`}
                                  className="rounded-xl p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer Bar */}
                {!editingItem && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3.5 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] text-xs text-slate-500 sm:px-5 sm:py-3 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                    <span className="hidden sm:inline">
                      Changes save automatically in this browser. Export JSON to update{' '}
                      <code className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px] dark:bg-slate-700">
                        storeConfig.ts
                      </code>
                      .
                    </span>
                    <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                      <button
                        type="button"
                        onClick={handleCopyConfig}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {copiedConfig ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Copied JSON!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Export JSON</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={onResetDefaults}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>
                )}
                  </>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
