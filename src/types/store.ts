export type OrderMode = 'retail' | 'wholesale';

export type CategoryId =
  | 'all'
  | 'daily'
  | 'leafy'
  | 'root'
  | 'gourds'
  | 'crucifers'
  | 'exotic'
  | 'herbs'
  | 'combos';

export interface PackOption {
  id: string;
  label: string;
  weightKg: number;
  price: number;
  mrp?: number;
}

export interface VegetableItem {
  id: string;
  name: string;
  localName?: string;
  category: Exclude<CategoryId, 'all'>;
  emoji: string;
  image: string;
  accentBg: string;
  grade: 'Grade A' | 'Farm Fresh' | 'Organic';
  origin: string;
  harvestNote: string;
  inStock: boolean;
  retailPacks: PackOption[];
  wholesalePacks: PackOption[];
}

export interface CartItem {
  productId: string;
  packId: string;
  mode: OrderMode;
  quantity: number;
}

export interface OrderRecordItem {
  productId: string;
  name: string;
  packLabel: string;
  quantity: number;
  weightKg: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  mode: OrderMode;
  customerName: string;
  phone: string;
  paymentPreference: CheckoutForm['paymentPreference'];
  totalWeightKg: number;
  totalAmount: number;
  items: OrderRecordItem[];
}

export interface CheckoutForm {
  customerName: string;
  phone: string;
  deliveryType: 'Home Delivery' | 'Veg Market Bulk' | 'Farm Pickup';
  deliverySlot: string;
  paymentPreference: 'Cash / UPI on Delivery' | 'Advance UPI';
  utrNumber?: string;
  address: string;
  notes: string;
}

export interface CeoProfile {
  name: string;
  title: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  photo: string;
  bio: string;
}

export interface StoreConfig {
  storeName: string;
  tagline: string;
  whatsappNumber: string; // Digits only with country code, e.g. 919686134760
  displayPhone: string;
  upiId: string;
  upiQrImage?: string;
  adminPin: string;
  currencySymbol: string;
  locationLabel: string;
  lastUpdatedText: string;
  retailMinOrder: number;
  wholesaleMinOrder: number;
  deliverySlots: {
    retail: string[];
    wholesale: string[];
  };
  ceo: CeoProfile;
}
