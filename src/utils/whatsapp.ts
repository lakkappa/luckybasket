import { STORE_CONFIG, VEGETABLES } from '../config/storeConfig';
import type { CartItem, CheckoutForm, OrderMode, PackOption, VegetableItem } from '../types/store';

export interface ResolvedCartLine {
  item: CartItem;
  product: VegetableItem;
  pack: PackOption;
  lineTotal: number;
  lineWeightKg: number;
}

export function getPacksForMode(product: VegetableItem, mode: OrderMode): PackOption[] {
  return mode === 'wholesale' ? product.wholesalePacks : product.retailPacks;
}

export function resolveCartLines(
  cart: CartItem[],
  vegetables: VegetableItem[] = VEGETABLES,
): ResolvedCartLine[] {
  const lines: ResolvedCartLine[] = [];
  for (const item of cart) {
    const product = vegetables.find((v) => v.id === item.productId);
    if (!product) continue;
    const packs = getPacksForMode(product, item.mode);
    const pack = packs.find((p) => p.id === item.packId) ?? packs[0];
    if (!pack) continue;
    lines.push({
      item,
      product,
      pack,
      lineTotal: pack.price * item.quantity,
      lineWeightKg: Number((pack.weightKg * item.quantity).toFixed(2)),
    });
  }
  return lines;
}

export function formatWeight(kg: number): string {
  if (kg < 1) {
    return `${Math.round(kg * 1000)} g`;
  }
  return `${Number(kg.toFixed(2))} kg`;
}

export function buildWhatsAppOrderMessage(
  lines: ResolvedCartLine[],
  form: CheckoutForm,
  mode: OrderMode,
  storeName: string = STORE_CONFIG.storeName,
): string {
  const orderRef = `LB-${Math.floor(1000 + Math.random() * 9000)}`;
  const currency = STORE_CONFIG.currencySymbol;
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const totalWeight = lines.reduce((sum, l) => sum + l.lineWeightKg, 0);

  const itemLines = lines.map(
    (line, idx) =>
      `${idx + 1}. ${line.product.name} (${line.pack.label}) × ${line.item.quantity} = ${currency}${line.lineTotal.toLocaleString('en-IN')}`,
  );

  const parts = [
    `🌿 *NEW ORDER — ${storeName}*`,
    `Ref: #${orderRef} | Channel: ${mode === 'wholesale' ? 'Veg Market / Wholesale' : 'Home Retail'}`,
    `--------------------------------`,
    ...itemLines,
    `--------------------------------`,
    `📦 Total Weight: *${formatWeight(totalWeight)}*`,
    `💰 Est. Total: *${currency}${subtotal.toLocaleString('en-IN')}*`,
    ``,
    `👤 *Buyer Details*`,
    `Name: ${form.customerName.trim()}`,
    `Phone: ${form.phone.trim()}`,
    `Type: ${form.deliveryType}`,
    `Slot: ${form.deliverySlot}`,
    `Payment: ${form.paymentPreference}`,
    ...(form.paymentPreference === 'Advance UPI' && form.utrNumber?.trim()
      ? [`UPI Ref / UTR: ${form.utrNumber.trim()}`]
      : []),
    `Address / Market: ${form.address.trim() || 'Self Pickup at Farm'}`,
  ];

  if (form.notes.trim()) {
    parts.push(`Notes: ${form.notes.trim()}`);
  }

  parts.push('', 'Please confirm availability & final dispatch time. Thank you!');

  return parts.join('\n');
}

export function getWhatsAppUrl(
  message: string,
  whatsappNumber: string = STORE_CONFIG.whatsappNumber,
): string {
  const cleanNumber = whatsappNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export type UpiAppScheme = 'upi' | 'gpay' | 'phonepe' | 'paytm';

export function getUpiPaymentUrl(
  amount: number,
  upiId: string = STORE_CONFIG.upiId,
  payeeName: string = STORE_CONFIG.storeName,
  note: string = 'LuckyBasket Vegetable Order',
  options?: { includeAmount?: boolean; scheme?: UpiAppScheme },
): string {
  const cleanPa = upiId.trim().replace(/\s+/g, '');
  const parts = [
    `pa=${cleanPa}`,
    `pn=${encodeURIComponent(payeeName.trim())}`,
    `cu=INR`,
    `tn=${encodeURIComponent(note.trim())}`,
  ];
  if (options?.includeAmount && amount > 0) {
    parts.splice(2, 0, `am=${amount.toFixed(2)}`);
  }

  const query = parts.join('&');
  switch (options?.scheme) {
    case 'gpay':
      return `tez://upi/pay?${query}`;
    case 'phonepe':
      return `phonepe://pay?${query}`;
    case 'paytm':
      return `paytmmp://pay?${query}`;
    default:
      return `upi://pay?${query}`;
  }
}

export function buildRateListWhatsAppMessage(
  vegetables: VegetableItem[],
  mode: OrderMode,
): string {
  const currency = STORE_CONFIG.currencySymbol;
  const available = vegetables.filter((v) => v.inStock);
  const lines = available.map((v, i) => {
    const pack = getPacksForMode(v, mode)[0];
    if (!pack) return '';
    return `${i + 1}. ${v.name}: ${currency}${pack.price} / ${pack.label}`;
  });

  return [
    `🌿 *${STORE_CONFIG.storeName} — Today's ${mode === 'wholesale' ? 'Wholesale' : 'Retail'} Rates*`,
    `--------------------------------`,
    ...lines.filter(Boolean),
    `--------------------------------`,
    `Reply with item names & quantities to order!`,
  ].join('\n');
}
