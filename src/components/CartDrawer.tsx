import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { getLocalizedVegName, type Language, type Translations } from '../i18n/translations';
import type { CheckoutForm, OrderMode, OrderRecord, StoreConfig } from '../types/store';
import {
  buildWhatsAppOrderMessage,
  formatWeight,
  getUpiPaymentUrl,
  getWhatsAppUrl,
  type ResolvedCartLine,
} from '../utils/whatsapp';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  mode: OrderMode;
  lines: ResolvedCartLine[];
  onUpdateQty: (productId: string, packId: string, delta: number) => void;
  onClearCart: () => void;
  onOrderPlaced: (record: OrderRecord) => void;
  storeConfig: StoreConfig;
  lang: Language;
  t: Translations;
}

export function CartDrawer({
  isOpen,
  onClose,
  mode,
  lines,
  onUpdateQty,
  onClearCart,
  onOrderPlaced,
  storeConfig,
  lang,
  t,
}: CartDrawerProps) {
  const slots = storeConfig.deliverySlots[mode];

  const [form, setForm] = useState<CheckoutForm>({
    customerName: '',
    phone: '',
    deliveryType: mode === 'wholesale' ? 'Veg Market Bulk' : 'Home Delivery',
    deliverySlot: slots[0],
    paymentPreference: 'Cash / UPI on Delivery',
    utrNumber: '',
    address: '',
    notes: '',
  });
  const [error, setError] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [lockQrAmount, setLockQrAmount] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      deliveryType: mode === 'wholesale' ? 'Veg Market Bulk' : 'Home Delivery',
      deliverySlot: storeConfig.deliverySlots[mode][0],
    }));
  }, [mode, storeConfig]);

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const totalWeight = lines.reduce((sum, l) => sum + l.lineWeightKg, 0);
  const minOrder =
    mode === 'wholesale'
      ? storeConfig.wholesaleMinOrder
      : storeConfig.retailMinOrder;
  const belowMinOrder = subtotal > 0 && subtotal < minOrder;

  const isIosDevice =
    typeof navigator !== 'undefined' &&
    (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.userAgent.toLowerCase().includes('mac') && 'ontouchend' in document));

  const upiQrUrl = getUpiPaymentUrl(
    subtotal,
    storeConfig.upiId,
    storeConfig.storeName,
    `${storeConfig.storeName} Order`,
    { includeAmount: lockQrAmount, scheme: 'upi' },
  );
  const gpayUrl = getUpiPaymentUrl(
    subtotal,
    storeConfig.upiId,
    storeConfig.storeName,
    `${storeConfig.storeName} Order`,
    { includeAmount: lockQrAmount, scheme: 'gpay' },
  );
  const phonepeUrl = getUpiPaymentUrl(
    subtotal,
    storeConfig.upiId,
    storeConfig.storeName,
    `${storeConfig.storeName} Order`,
    { includeAmount: lockQrAmount, scheme: 'phonepe' },
  );
  const paytmUrl = getUpiPaymentUrl(
    subtotal,
    storeConfig.upiId,
    storeConfig.storeName,
    `${storeConfig.storeName} Order`,
    { includeAmount: lockQrAmount, scheme: 'paytm' },
  );

  const validateForm = (): boolean => {
    if (lines.length === 0) {
      setError('Please select at least one vegetable before ordering.');
      return false;
    }
    if (!form.customerName.trim()) {
      setError('Please enter your name or shop/market name.');
      return false;
    }
    if (form.phone.trim().length < 8) {
      setError('Please enter a valid contact phone number.');
      return false;
    }
    if (form.deliveryType !== 'Farm Pickup' && !form.address.trim()) {
      setError('Please enter your delivery address or vegetable market stall details.');
      return false;
    }
    setError('');
    return true;
  };

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    const message = buildWhatsAppOrderMessage(lines, form, mode, storeConfig.storeName);
    const url = getWhatsAppUrl(message, storeConfig.whatsappNumber);
    window.open(url, '_blank', 'noopener,noreferrer');

    const record: OrderRecord = {
      id: `LB-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      mode,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      paymentPreference: form.paymentPreference,
      totalWeightKg: Number(totalWeight.toFixed(2)),
      totalAmount: subtotal,
      items: lines.map((l) => ({
        productId: l.product.id,
        name: l.product.name,
        packLabel: l.pack.label,
        quantity: l.item.quantity,
        weightKg: l.lineWeightKg,
        lineTotal: l.lineTotal,
      })),
    };

    onClearCart();
    onClose();
    onOrderPlaced(record);
  };

  const handleCopyOrder = async () => {
    if (!validateForm()) return;
    const message = buildWhatsAppOrderMessage(lines, form, mode, storeConfig.storeName);
    await navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyUpi = async () => {
    await navigator.clipboard.writeText(storeConfig.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const upiPhone = storeConfig.whatsappNumber.replace(/^91/, '');

  const handleCopyPhone = async () => {
    await navigator.clipboard.writeText(upiPhone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cart-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
        >
          <motion.div
            key="cart-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl dark:bg-slate-900 dark:text-slate-100"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-[#1B6B3A] dark:text-emerald-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.yourOrder} ({lines.length})
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {lines.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.clear}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close cart"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {lines.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex h-64 flex-col items-center justify-center text-center"
                >
                  <span className="mb-3 text-5xl">🧺</span>
                  <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
                    {t.emptyCartTitle}
                  </p>
                  <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                    {t.emptyCartSub}
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-6">
                  {/* Cart Items */}
                  <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/50 px-3 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-800/40">
                    <AnimatePresence initial={false}>
                      {lines.map(({ item, product, pack, lineTotal }) => (
                        <motion.li
                          key={`${item.productId}-${item.packId}`}
                          layout
                          initial={{ opacity: 0, x: 18 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -18 }}
                          transition={{ duration: 0.2 }}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-10 w-10 rounded-lg bg-white object-contain p-1 shadow-2xs"
                            />
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {getLocalizedVegName(product.id, product.name, lang)}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {pack.label} • {storeConfig.currencySymbol}
                                {pack.price} each
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-800">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.productId, item.packId, -1)}
                                aria-label="Decrease quantity"
                                className="rounded p-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-4 text-center text-xs font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.productId, item.packId, 1)}
                                aria-label="Increase quantity"
                                className="rounded p-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="w-16 text-right text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                              {storeConfig.currencySymbol}
                              {lineTotal.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>

                  {/* Totals Summary */}
                  <div className="rounded-xl bg-emerald-50/70 p-3.5 text-sm dark:bg-emerald-950/40">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>{t.totalWeight}</span>
                      <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                        {formatWeight(totalWeight)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex justify-between text-base font-extrabold text-slate-900 dark:text-white">
                      <span>{t.estTotal}</span>
                      <span className="tabular-nums text-[#1B6B3A] dark:text-emerald-400">
                        {storeConfig.currencySymbol}
                        {subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    {belowMinOrder && (
                      <p className="mt-2 rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-medium text-amber-900">
                        Suggested minimum for {mode === 'wholesale' ? 'wholesale' : 'delivery'}{' '}
                        is {storeConfig.currencySymbol}
                        {minOrder.toLocaleString('en-IN')}. You can still send via WhatsApp to
                        confirm.
                      </p>
                    )}
                  </div>

                  {/* Buyer Details Form */}
                  <form id="whatsapp-order-form" onSubmit={handleSendWhatsApp} className="space-y-3">
                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                      {t.deliveryDetails}
                    </h3>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {t.nameLabel}
                        </label>
                        <input
                          type="text"
                          value={form.customerName}
                          onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                          placeholder={
                            mode === 'wholesale' ? 'e.g., Ramesh Veg Stall' : 'e.g., Priya Sharma'
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1B6B3A] focus:ring-2 focus:ring-emerald-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {t.phoneLabel}
                        </label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="10-digit mobile number"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1B6B3A] focus:ring-2 focus:ring-emerald-100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {t.orderTypeLabel}
                        </label>
                        <select
                          value={form.deliveryType}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              deliveryType: e.target.value as CheckoutForm['deliveryType'],
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#1B6B3A]"
                        >
                          <option value="Home Delivery">Home Delivery</option>
                          <option value="Veg Market Bulk">Veg Market Bulk</option>
                          <option value="Farm Pickup">Farm Pickup</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {t.slotLabel}
                        </label>
                        <select
                          value={form.deliverySlot}
                          onChange={(e) => setForm({ ...form, deliverySlot: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#1B6B3A]"
                        >
                          {slots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t.paymentLabel}
                      </label>
                      <select
                        value={form.paymentPreference}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            paymentPreference: e.target
                              .value as CheckoutForm['paymentPreference'],
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      >
                        <option value="Cash / UPI on Delivery">
                          {t.payOnDelivery}
                        </option>
                        <option value="Advance UPI">
                          {t.payNowUpi}
                        </option>
                      </select>
                    </div>

                    {/* Zero-API Client-Side UPI QR & Deep Link Card */}
                    <AnimatePresence>
                      {form.paymentPreference === 'Advance UPI' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3 dark:border-emerald-800/70 dark:bg-emerald-950/35">
                            <div className="flex flex-col items-center gap-3 sm:flex-row">
                              <div className="shrink-0 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
                                {storeConfig.upiQrImage ? (
                                  <img
                                    src={storeConfig.upiQrImage}
                                    alt={`UPI QR for ${storeConfig.upiId}`}
                                    className="h-[164px] w-[164px] object-contain"
                                  />
                                ) : (
                                  <QRCodeSVG
                                    value={upiQrUrl}
                                    size={164}
                                    includeMargin
                                    level="M"
                                  />
                                )}
                              </div>
                              <div className="flex-1 space-y-2 text-center sm:text-left">
                                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                                  Pay {storeConfig.currencySymbol}
                                  {subtotal.toLocaleString('en-IN')} via UPI
                                </p>
                                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                                  <code className="rounded-md bg-white px-2 py-1 text-[11px] font-bold text-slate-800 dark:bg-slate-900 dark:text-emerald-300">
                                    {storeConfig.upiId}
                                  </code>
                                  <button
                                    type="button"
                                    onClick={handleCopyUpi}
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                  >
                                    {copiedUpi ? (
                                      <>
                                        <Check className="h-3 w-3 text-emerald-600" />
                                        Copied ID
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3 w-3" />
                                        Copy ID
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleCopyPhone}
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                  >
                                    {copiedPhone ? (
                                      <>
                                        <Check className="h-3 w-3 text-emerald-600" />
                                        Copied {upiPhone}
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3 w-3" />
                                        Copy {upiPhone}
                                      </>
                                    )}
                                  </button>
                                </div>

                                {isIosDevice ? (
                                  <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 sm:justify-start">
                                    <a
                                      href={gpayUrl}
                                      className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:bg-slate-800"
                                    >
                                      GPay
                                    </a>
                                    <a
                                      href={phonepeUrl}
                                      className="inline-flex items-center gap-1 rounded-xl bg-indigo-700 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:bg-indigo-800"
                                    >
                                      PhonePe
                                    </a>
                                    <a
                                      href={paytmUrl}
                                      className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:bg-sky-700"
                                    >
                                      Paytm
                                    </a>
                                  </div>
                                ) : (
                                  <a
                                    href={upiQrUrl}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B6B3A] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#14522C]"
                                  >
                                    <Smartphone className="h-3.5 w-3.5" />
                                    Open UPI App (GPay / PhonePe)
                                  </a>
                                )}

                                <label className="flex items-start justify-center gap-1.5 pt-1 text-left text-[11px] text-slate-600 sm:justify-start dark:text-slate-300">
                                  <input
                                    type="checkbox"
                                    checked={lockQrAmount}
                                    onChange={(e) => setLockQrAmount(e.target.checked)}
                                    className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-[#1B6B3A]"
                                  />
                                  <span>
                                    Pre-fill {storeConfig.currencySymbol}
                                    {subtotal.toLocaleString('en-IN')} in QR (uncheck if GPay/PhonePe blocks personal VPA amount)
                                  </span>
                                </label>
                              </div>
                            </div>

                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                UPI Ref / UTR Number (Optional — or share screenshot in WhatsApp)
                              </label>
                              <input
                                type="text"
                                value={form.utrNumber ?? ''}
                                onChange={(e) =>
                                  setForm({ ...form, utrNumber: e.target.value })
                                }
                                placeholder="e.g., 436128901234"
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {form.deliveryType !== 'Farm Pickup' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          {mode === 'wholesale'
                            ? 'Market Name, Stall / Shop No. & Landmark *'
                            : 'Full Delivery Address & Landmark *'}
                        </label>
                        <textarea
                          rows={2}
                          value={form.address}
                          onChange={(e) => setForm({ ...form, address: e.target.value })}
                          placeholder={
                            mode === 'wholesale'
                              ? 'e.g., KR Market, Gate 2, Stall 14'
                              : 'House/Flat No, Street, Area, Pincode'
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1B6B3A] focus:ring-2 focus:ring-emerald-100"
                        />
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Special Notes (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder="e.g., Prefer firm tomatoes, call on arrival"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1B6B3A] focus:ring-2 focus:ring-emerald-100"
                      />
                    </div>

                    {error && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                      >
                        {error}
                      </motion.p>
                    )}
                  </form>

                  {/* Live WhatsApp Message Preview */}
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                    <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                      {t.waPreviewTitle}
                    </p>
                    <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg bg-white p-2.5 font-sans text-xs text-slate-700 shadow-2xs dark:bg-slate-950 dark:text-slate-200">
                      {buildWhatsAppOrderMessage(
                        lines,
                        {
                          ...form,
                          customerName: form.customerName || 'Your Name',
                          phone: form.phone || '9876543210',
                          address: form.address || 'Your Delivery Address',
                        },
                        mode,
                      )}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Footer CTA */}
            {lines.length > 0 && (
              <div className="space-y-2 border-t border-slate-200 bg-white px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900">
                <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                  {t.orderSentTo}{' '}
                  <span className="font-bold text-slate-800 tabular-nums dark:text-slate-200">
                    {storeConfig.displayPhone}
                  </span>
                </p>
                <motion.button
                  type="submit"
                  form="whatsapp-order-form"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-5 w-5" />
                  {t.placeOrderWa} ({storeConfig.currencySymbol}
                  {subtotal.toLocaleString('en-IN')})
                </motion.button>

                <button
                  type="button"
                  onClick={handleCopyOrder}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{t.copiedOrderText}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.copyOrderText}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
