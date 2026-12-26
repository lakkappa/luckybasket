export type Language = 'en' | 'hi' | 'kn';

export const LANGUAGE_OPTIONS: { code: Language; label: string; short: string }[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'hi', label: 'हिन्दी', short: 'हिन्दी' },
  { code: 'kn', label: 'ಕನ್ನಡ', short: 'ಕನ್ನಡ' },
];

export const VEG_NAME_TRANSLATIONS: Record<string, { hi: string; kn: string }> = {
  'tomato-country': { hi: 'देसी टमाटर', kn: 'ನಾಟಿ ಟೊಮೆಟೊ' },
  'onion-red': { hi: 'लाल प्याज', kn: 'ಕೆಂಪು ಈರುಳ್ಳಿ' },
  'potato-jyoti': { hi: 'ताजा आलू', kn: 'ತಾಜಾ ಆಲೂಗಡ್ಡೆ' },
  'spinach-palak': { hi: 'बेबी पालक', kn: 'ಪಾಲಕ್ ಸೊಪ್ಪು' },
  'coriander-fresh': { hi: 'ताजा धनिया', kn: 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು' },
  'green-chilli': { hi: 'गुंटूर हरी मिर्च', kn: 'ಹಸಿರು ಮೆಣಸಿನಕಾಯಿ' },
  'okra-bhindi': { hi: 'ताजा भिंडी', kn: 'ಬೆಂಡೆಕಾಯಿ' },
  'carrot-ooty': { hi: 'ऊटी गाजर', kn: 'ಊಟಿ ಕ್ಯಾರೆಟ್' },
  'cucumber-green': { hi: 'हरा खीरा', kn: 'ಸೌತೆಕಾಯಿ' },
  cauliflower: { hi: 'फूलगोभी', kn: 'ಹೂಕೋಸು' },
  'bottle-gourd': { hi: 'लौकी', kn: 'ಸೋರೆಕಾಯಿ' },
  'french-beans': { hi: 'फ्रेंच बीन्स', kn: 'ಹುರುಳಿಕಾಯಿ' },
  'family-basket': { hi: 'साप्ताहिक सब्जी बॉक्स', kn: 'ವಾರದ ಕುಟುಂಬ ತರಕಾರಿ ಬಾಕ್ಸ್' },
  broccoli: { hi: 'ताजा ब्रोकली', kn: 'ತಾಜಾ ಬ್ರೊಕೋಲಿ' },
  capsicum: { hi: 'रंगीन शिमला मिर्च', kn: 'ಬಣ್ಣದ ದೊಡ್ಡ ಮೆಣಸಿನಕಾಯಿ' },
  beetroot: { hi: 'ताजा चुकंदर', kn: 'ತಾಜಾ ಬೀಟ್‌ರೂಟ್' },
  karela: { hi: 'ताजा करेला', kn: 'ತಾಜಾ ಹಾಗಲಕಾಯಿ' },
  brinjal: { hi: 'ताजा बैंगन', kn: 'ತಾಜಾ ಬದನೆಕಾಯಿ' },
  peas: { hi: 'हरी मटर', kn: 'ಹಸಿರು ಬಟಾಣಿ' },
  ginger: { hi: 'ताजा अदरक', kn: 'ತಾಜಾ ಶುಂಠಿ' },
  lemon: { hi: 'ताजा नींबू', kn: 'ತಾಜಾ ನಿಂಬೆಹಣ್ಣು' },
  mint: { hi: 'ताजा पुदीना', kn: 'ತಾಜಾ ಪುದೀನ' },
};

export interface Translations {
  cutoffPrefix: string;
  cutoffSuffix: string;
  farmDirect: string;
  homeRetail: string;
  vegMarketBulk: string;
  smartAgri: string;
  support: string;
  admin: string;
  cart: string;
  heroBadge: string;
  heroTitleRetail: string;
  heroTitleWholesale: string;
  heroSubRetail: string;
  heroSubWholesale: string;
  trustGrading: string;
  trustSlotsRetail: string;
  trustSlotsWholesale: string;
  orderDesk: string;
  morningBox: string;
  fresh: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  searchPlaceholder: string;
  shopByCategory: string;
  organicOnly: string;
  sortRecommended: string;
  sortPriceLow: string;
  sortPriceHigh: string;
  sortDiscount: string;
  offLabel: string;
  repeatLastOrder: string;
  inStockOnly: string;
  cardsView: string;
  rateBoardView: string;
  itemsCount: string;
  noResults: string;
  resetFilters: string;
  categories: Record<string, string>;
  selectPack: string;
  bulkPack: string;
  addBtn: string;
  soldOut: string;
  unavailable: string;
  inCart: string;
  rateBoardTitle: string;
  rateBoardSub: string;
  shareRateList: string;
  colVegetable: string;
  colGrade: string;
  colPackSize: string;
  colRateKg: string;
  colPackPrice: string;
  colQuickAdd: string;
  yourOrder: string;
  clear: string;
  emptyCartTitle: string;
  emptyCartSub: string;
  totalWeight: string;
  estTotal: string;
  deliveryDetails: string;
  nameLabel: string;
  phoneLabel: string;
  orderTypeLabel: string;
  slotLabel: string;
  paymentLabel: string;
  payOnDelivery: string;
  payNowUpi: string;
  scanQrTitle: string;
  openUpiApp: string;
  utrLabel: string;
  addressLabel: string;
  notesLabel: string;
  waPreviewTitle: string;
  orderSentTo: string;
  placeOrderWa: string;
  copyOrderText: string;
  copiedOrderText: string;
  orderSuccessToast: string;
  videoBadge: string;
  videoTitle: string;
  listenAudio: string;
  audioOn: string;
  play: string;
  pause: string;
  playAgain: string;
  replay: string;
  chaptersTitle: string;
  scenes: { title: string; badge: string; caption: string }[];
  ceoCareBadge: string;
  ceoHeading: string;
  ceoBio: string;
  directCareActive: string;
  award1Title: string;
  award1Sub: string;
  award2Title: string;
  award2Sub: string;
  award3Title: string;
  award3Sub: string;
  mobileCall: string;
  whatsappDirect: string;
  emailDirect: string;
  footerQuickLinks: string;
  footerDispatch: string;
  footerSupportDesk: string;
  footerRights: string;
  askAssistant: string;
  closeHelp: string;
  botTitle: string;
  botSubtitle: string;
  botWelcome: string;
  botPlaceholder: string;
  botPrompts: string[];
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    cutoffPrefix: 'Order within',
    cutoffSuffix: 'for next morning 6:00 AM fresh harvest dispatch',
    farmDirect: 'Farm Direct',
    homeRetail: 'Home Retail',
    vegMarketBulk: 'Veg Market / Bulk',
    smartAgri: 'Smart Agriculture',
    support: 'Support',
    admin: 'Admin',
    cart: 'Cart',
    heroBadge: 'Direct WhatsApp Ordering • No App Login Needed',
    heroTitleRetail: 'Fresh Morning-Harvested Vegetables',
    heroTitleWholesale: 'Wholesale & Veg Market Bulk Supply',
    heroSubRetail: 'Farm-fresh vegetables direct to your kitchen or vegetable market',
    heroSubWholesale:
      'Crate & sack pricing for vegetable markets, retailers, hotels, and caterers. Select bulk packs and send your PO straight to WhatsApp.',
    trustGrading: 'Farm-Direct Grading',
    trustSlotsRetail: 'Same-Day & Next-Morning Slots',
    trustSlotsWholesale: '4:30 AM Mandi & Market Slots',
    orderDesk: 'Order Desk',
    morningBox: 'Morning Harvest Box',
    fresh: 'Fresh',
    step1Title: 'Pick Retail or Market Mode',
    step1Desc: 'Switch between home packs or 10–50 kg bulk crates.',
    step2Title: 'Select Fresh Vegetables',
    step2Desc: 'Tap + Add on any item and adjust pack sizes.',
    step3Title: 'Send Order on WhatsApp',
    step3Desc: 'Instant formatted bill sent straight to our order desk.',
    searchPlaceholder: 'Search tomato, onion, bhindi, broccoli...',
    shopByCategory: 'Shop by Category',
    organicOnly: 'Organic',
    sortRecommended: 'Sort: Featured',
    sortPriceLow: 'Price: Low to High',
    sortPriceHigh: 'Price: High to Low',
    sortDiscount: 'Best Discount',
    offLabel: 'OFF',
    repeatLastOrder: 'Repeat Last Order',
    inStockOnly: 'In Stock Only',
    cardsView: 'Cards',
    rateBoardView: 'Rate Board',
    itemsCount: 'items',
    noResults: 'No vegetables matched your search.',
    resetFilters: 'Reset Filters',
    categories: {
      all: 'All Vegetables',
      daily: 'Daily Essentials',
      leafy: 'Leafy Greens',
      root: 'Roots & Bulbs',
      gourds: 'Beans, Gourds & Okra',
      crucifers: 'Cauliflower & Peas',
      exotic: 'Exotic & Salad',
      herbs: 'Herbs, Chilli & Lemon',
      combos: 'Value Baskets',
    },
    selectPack: 'Select Pack',
    bulkPack: 'Bulk Pack',
    addBtn: 'Add',
    soldOut: 'Sold Out',
    unavailable: 'Unavailable',
    inCart: 'In Cart',
    rateBoardTitle: "Today's Quick Order & Rate Board",
    rateBoardSub: 'Punch in quantities fast across all vegetables in one table',
    shareRateList: 'Share Rate List on WhatsApp',
    colVegetable: 'Vegetable',
    colGrade: 'Grade',
    colPackSize: 'Pack Size',
    colRateKg: 'Rate / kg',
    colPackPrice: 'Pack Price',
    colQuickAdd: 'Quick Add',
    yourOrder: 'Your Order',
    clear: 'Clear',
    emptyCartTitle: 'Your vegetable basket is empty',
    emptyCartSub:
      'Select fresh vegetables from the catalog and send your order directly on WhatsApp.',
    totalWeight: 'Total Weight',
    estTotal: 'Estimated Total',
    deliveryDetails: 'Delivery / Pickup Details',
    nameLabel: 'Name / Shop Name *',
    phoneLabel: 'Phone Number *',
    orderTypeLabel: 'Order Type',
    slotLabel: 'Preferred Slot',
    paymentLabel: 'Payment Preference',
    payOnDelivery: 'Cash / UPI on Delivery',
    payNowUpi: 'Pay Now via UPI (QR / GPay / PhonePe)',
    scanQrTitle: 'Scan QR or Tap to Pay',
    openUpiApp: 'Open UPI App (GPay / PhonePe)',
    utrLabel: 'UPI Ref / UTR Number (Optional — or share screenshot in WhatsApp)',
    addressLabel: 'Delivery Address & Landmark *',
    notesLabel: 'Special Notes (Optional)',
    waPreviewTitle: 'WhatsApp Message Preview',
    orderSentTo: 'Order will be sent to Owner / Admin WhatsApp:',
    placeOrderWa: 'Place Order on WhatsApp',
    copyOrderText: 'Copy Order Text Instead',
    copiedOrderText: 'Order Text Copied!',
    orderSuccessToast: 'Order sent to WhatsApp! Your cart has been reset.',
    videoBadge: 'Interactive Video Walkthrough • 20 Sec',
    videoTitle: 'See How Easy It Is to Order on LuckyBasket',
    listenAudio: 'Listen Audio',
    audioOn: 'Audio On',
    play: 'Play',
    pause: 'Pause',
    playAgain: 'Play Again',
    replay: 'Replay',
    chaptersTitle: 'Video Chapters (Click to Jump)',
    scenes: [
      {
        title: '1. Choose Retail or Veg Market Mode',
        badge: 'Step 01',
        caption:
          'Tap "Home Retail" for kitchen packs (250g–5kg) or "Veg Market / Bulk" for 10kg–50kg crates.',
      },
      {
        title: '2. Select Fresh Vegetables & Packs',
        badge: 'Step 02',
        caption:
          'Browse daily morning-harvested produce, pick your pack size, and tap + Add to build your basket.',
      },
      {
        title: '3. Pay via UPI QR or Cash on Delivery',
        badge: 'Step 03',
        caption:
          'Open Cart, pick your morning or evening slot, and pay via UPI QR (9686134760-2@ybl) or on delivery.',
      },
      {
        title: '4. Place Order Straight on WhatsApp',
        badge: 'Step 04',
        caption:
          'Tap "Place Order on WhatsApp" — your itemized bill goes directly to +91 96861 34760!',
      },
    ],
    ceoCareBadge: 'Direct Leadership & Customer Care',
    ceoHeading: 'Need Help? Reach Out to Me Directly',
    ceoBio:
      'Committed to connecting local farmers directly with households and vegetable markets. Every crate and basket is personally backed by transparent daily pricing, honest weight, and same-day freshness. If you ever face an issue with quality, pricing, or delivery, reach out to me directly.',
    directCareActive: 'Direct Care Active',
    award1Title: 'Agri-Excellence 2026',
    award1Sub: 'Best Farm-to-Market Initiative',
    award2Title: 'Zero-Middleman Gold',
    award2Sub: '100% Transparent Mandi Pricing',
    award3Title: '4.9 ★ Freshness Score',
    award3Sub: 'Trusted by Homes & Veg Markets',
    mobileCall: 'Mobile / Call',
    whatsappDirect: 'WhatsApp Direct',
    emailDirect: 'Email Direct',
    footerQuickLinks: 'Quick Links',
    footerDispatch: 'Dispatch & Payments',
    footerSupportDesk: 'Order & Support Desk',
    footerRights: 'All rights reserved.',
    askAssistant: 'Ask Assistant',
    closeHelp: 'Close Help',
    botTitle: 'LuckyBasket Assistant',
    botSubtitle: 'Instant FAQ & Rate Helper',
    botWelcome:
      'Hi! 👋 Welcome to LuckyBasket. Ask me about delivery slots, wholesale rates, payment options, or type any vegetable name!',
    botPlaceholder: 'Ask a question or vegetable...',
    botPrompts: [
      'How to order?',
      'Delivery slots?',
      'Wholesale / Bulk rates?',
      'Payment options?',
      'Order issue / CEO contact',
    ],
  },

  hi: {
    cutoffPrefix: 'अगली सुबह 6:00 बजे ताज़ा डिलीवरी के लिए',
    cutoffSuffix: 'के भीतर ऑर्डर करें',
    farmDirect: 'सीधे खेत से',
    homeRetail: 'होम रिटेल',
    vegMarketBulk: 'सब्जी मंडी / थोक',
    smartAgri: 'स्मार्ट कृषि',
    support: 'सहायता',
    admin: 'एडमिन',
    cart: 'कार्ट',
    heroBadge: 'सीधा व्हाट्सएप ऑर्डर • लॉगिन की जरूरत नहीं',
    heroTitleRetail: 'सुबह की ताज़ा खेत से आई सब्जियां',
    heroTitleWholesale: 'थोक और सब्जी मंडी सप्लाई',
    heroSubRetail: 'सीधे खेत से आपके किचन या सब्जी मंडी तक ताज़ा सब्जियां',
    heroSubWholesale:
      'मंडी व्यापारियों, दुकानदारों और होटलों के लिए क्रेट और बोरी की कीमतें। बल्क पैक चुनें और सीधे व्हाट्सएप पर ऑर्डर भेजें।',
    trustGrading: 'खेत से सीधी ग्रेडिंग',
    trustSlotsRetail: 'उसी दिन और अगली सुबह स्लॉट',
    trustSlotsWholesale: 'सुबह 4:30 मंडी और मार्केट स्लॉट',
    orderDesk: 'ऑर्डर डेस्क',
    morningBox: 'मॉर्निंग हार्वेस्ट बॉक्स',
    fresh: 'ताज़ा',
    step1Title: 'रिटेल या मंडी मोड चुनें',
    step1Desc: 'घरेलू पैक या 10–50 किग्रा थोक क्रेट में से चुनें।',
    step2Title: 'ताज़ा सब्जियां चुनें',
    step2Desc: '+ Add पर टैप करें और पैक का साइज चुनें।',
    step3Title: 'व्हाट्सएप पर ऑर्डर भेजें',
    step3Desc: 'तुरंत तैयार बिल सीधे हमारे ऑर्डर डेस्क पर जाता है।',
    searchPlaceholder: 'टमाटर, प्याज, भिंडी, ब्रोकली खोजें...',
    shopByCategory: 'श्रेणी के अनुसार खरीदें',
    organicOnly: 'ऑर्गेनिक',
    sortRecommended: 'क्रम: प्रमुख',
    sortPriceLow: 'कीमत: कम से ज्यादा',
    sortPriceHigh: 'कीमत: ज्यादा से कम',
    sortDiscount: 'सबसे ज्यादा छूट',
    offLabel: 'छूट',
    repeatLastOrder: 'पिछला ऑर्डर दोहराएं',
    inStockOnly: 'केवल उपलब्ध',
    cardsView: 'कार्ड्स',
    rateBoardView: 'रेट बोर्ड',
    itemsCount: 'आइटम',
    noResults: 'आपकी खोज से कोई सब्जी नहीं मिली।',
    resetFilters: 'फ़िल्टर रीसेट करें',
    categories: {
      all: 'सभी सब्जियां',
      daily: 'दैनिक ज़रूरतें',
      leafy: 'हरी पत्तेदार',
      root: 'जड़ और प्याज-आलू',
      gourds: 'लौकी, भिंडी और फलियां',
      crucifers: 'गोभी और हरी मटर',
      exotic: 'एग्जॉटिक और सलाद',
      herbs: 'धनिया, मिर्च और नींबू',
      combos: 'बचत बास्केट',
    },
    selectPack: 'पैक चुनें',
    bulkPack: 'थोक पैक',
    addBtn: 'जोड़ें',
    soldOut: 'खत्म (Sold Out)',
    unavailable: 'उपलब्ध नहीं',
    inCart: 'कार्ट में',
    rateBoardTitle: 'आज का क्विक ऑर्डर और रेट बोर्ड',
    rateBoardSub: 'एक ही टेबल में सभी सब्जियों की मात्रा तेजी से चुनें',
    shareRateList: 'व्हाट्सएप पर रेट लिस्ट शेयर करें',
    colVegetable: 'सब्जी',
    colGrade: 'ग्रेड',
    colPackSize: 'पैक साइज',
    colRateKg: 'दर / किग्रा',
    colPackPrice: 'पैक कीमत',
    colQuickAdd: 'जोड़ें',
    yourOrder: 'आपका ऑर्डर',
    clear: 'खाली करें',
    emptyCartTitle: 'आपकी सब्जी की टोकरी खाली है',
    emptyCartSub:
      'कैटलॉग से ताज़ा सब्जियां चुनें और सीधे व्हाट्सएप पर ऑर्डर भेजें।',
    totalWeight: 'कुल वजन',
    estTotal: 'अनुमानित कुल राशि',
    deliveryDetails: 'डिलीवरी / पिकअप विवरण',
    nameLabel: 'नाम / दुकान का नाम *',
    phoneLabel: 'मोबाइल नंबर *',
    orderTypeLabel: 'ऑर्डर प्रकार',
    slotLabel: 'पसंदीदा समय',
    paymentLabel: 'भुगतान का तरीका',
    payOnDelivery: 'डिलीवरी पर नकद / UPI',
    payNowUpi: 'अभी UPI से भुगतान करें (QR / GPay / PhonePe)',
    scanQrTitle: 'QR स्कैन करें या भुगतान के लिए टैप करें',
    openUpiApp: 'UPI ऐप खोलें (GPay / PhonePe)',
    utrLabel: 'UPI रेफरेंस / UTR नंबर (वैकल्पिक — या व्हाट्सएप में स्क्रीनशॉट भेजें)',
    addressLabel: 'डिलीवरी पता और लैंडमार्क *',
    notesLabel: 'विशेष निर्देश (वैकल्पिक)',
    waPreviewTitle: 'व्हाट्सएप संदेश पूर्वावलोकन',
    orderSentTo: 'ऑर्डर मालिक / एडमिन व्हाट्सएप पर भेजा जाएगा:',
    placeOrderWa: 'व्हाट्सएप पर ऑर्डर करें',
    copyOrderText: 'ऑर्डर टेक्स्ट कॉपी करें',
    copiedOrderText: 'ऑर्डर टेक्स्ट कॉपी हो गया!',
    orderSuccessToast: 'ऑर्डर व्हाट्सएप पर भेजा गया! आपका कार्ट रीसेट हो गया है।',
    videoBadge: 'इंटरैक्टिव वीडियो गाइड • 20 सेकंड',
    videoTitle: 'देखें LuckyBasket से ऑनलाइन ऑर्डर करना कितना आसान है',
    listenAudio: 'ऑडियो सुनें',
    audioOn: 'ऑडियो चालू',
    play: 'चलाएं',
    pause: 'रोकें',
    playAgain: 'फिर से चलाएं',
    replay: 'रीप्ले',
    chaptersTitle: 'वीडियो अध्याय (सीधे देखने के लिए क्लिक करें)',
    scenes: [
      {
        title: '1. रिटेल या सब्जी मंडी मोड चुनें',
        badge: 'चरण 01',
        caption:
          'घरेलू पैक (250g–5kg) के लिए "होम रिटेल" या 10–50 किग्रा क्रेट के लिए "सब्जी मंडी / थोक" चुनें।',
      },
      {
        title: '2. ताज़ा सब्जियां और पैक चुनें',
        badge: 'चरण 02',
        caption:
          'सुबह की ताज़ा सब्जियां देखें, पैक साइज चुनें और टोकरी में जोड़ने के लिए + Add पर टैप करें।',
      },
      {
        title: '3. UPI QR या कैश ऑन डिलीवरी चुनें',
        badge: 'चरण 03',
        caption:
          'कार्ट खोलें, सुबह या शाम का स्लॉट चुनें और UPI QR (9686134760-2@ybl) या डिलीवरी पर भुगतान करें।',
      },
      {
        title: '4. सीधे व्हाट्सएप पर ऑर्डर भेजें',
        badge: 'चरण 04',
        caption:
          '"व्हाट्सएप पर ऑर्डर करें" दबाएं — आपका पूरा बिल सीधे +91 96861 34760 पर पहुंच जाएगा!',
      },
    ],
    ceoCareBadge: 'सीधा नेतृत्व और ग्राहक सेवा',
    ceoHeading: 'कोई समस्या है? सीधे मुझसे संपर्क करें',
    ceoBio:
      'स्थानीय किसानों को सीधे घरों और सब्जी मंडियों से जोड़ने के लिए प्रतिबद्ध। हर क्रेट और बास्केट पारदर्शी दैनिक कीमतों, सही वजन और उसी दिन की ताजगी के साथ आती है। गुणवत्ता, कीमत या डिलीवरी से जुड़ी किसी भी समस्या के लिए सीधे मुझसे संपर्क करें।',
    directCareActive: 'सीधी सहायता सक्रिय',
    award1Title: 'कृषि उत्कृष्टता 2026',
    award1Sub: 'सर्वश्रेष्ठ फार्म-टू-मार्केट पहल',
    award2Title: 'जीरो-मिडलमैन गोल्ड',
    award2Sub: '100% पारदर्शी मंडी दरें',
    award3Title: '4.9 ★ ताजगी स्कोर',
    award3Sub: 'घरों और मंडियों का भरोसा',
    mobileCall: 'मोबाइल / कॉल',
    whatsappDirect: 'सीधा व्हाट्सएप',
    emailDirect: 'सीधा ईमेल',
    footerQuickLinks: 'त्वरित लिंक',
    footerDispatch: 'डिलीवरी और भुगतान',
    footerSupportDesk: 'ऑर्डर और सहायता डेस्क',
    footerRights: 'सर्वाधिकार सुरक्षित।',
    askAssistant: 'सहायक से पूछें',
    closeHelp: 'बंद करें',
    botTitle: 'LuckyBasket सहायक',
    botSubtitle: 'तुरंत सवाल और रेट हेल्पर',
    botWelcome:
      'नमस्ते! 👋 LuckyBasket में आपका स्वागत है। डिलीवरी स्लॉट, थोक दरें, भुगतान के बारे में पूछें या किसी सब्जी का नाम लिखें!',
    botPlaceholder: 'सवाल या सब्जी का नाम लिखें...',
    botPrompts: [
      'ऑर्डर कैसे करें?',
      'डिलीवरी स्लॉट?',
      'थोक / मंडी दरें?',
      'भुगतान के तरीके?',
      'ऑर्डर समस्या / CEO संपर्क',
    ],
  },

  kn: {
    cutoffPrefix: 'ನಾಳೆ ಬೆಳಿಗ್ಗೆ 6:00 ಕ್ಕೆ ತಾಜಾ ಪೂರೈಕೆಗಾಗಿ',
    cutoffSuffix: 'ಒಳಗೆ ಆರ್ಡರ್ ಮಾಡಿ',
    farmDirect: 'ನೇರವಾಗಿ ತೋಟದಿಂದ',
    homeRetail: 'ಮನೆ ರೀಟೇಲ್',
    vegMarketBulk: 'ತರಕಾರಿ ಮಾರುಕಟ್ಟೆ / ಸಗಟು',
    smartAgri: 'ಸ್ಮಾರ್ಟ್ ಕೃಷಿ',
    support: 'ಸಹಾಯ',
    admin: 'ಅಡ್ಮಿನ್',
    cart: 'ಕಾರ್ಟ್',
    heroBadge: 'ನೇರ ವಾಟ್ಸಾಪ್ ಆರ್ಡರ್ • ಲಾಗಿನ್ ಅಗತ್ಯವಿಲ್ಲ',
    heroTitleRetail: 'ಬೆಳಿಗ್ಗೆ ಕೊಯ್ಲು ಮಾಡಿದ ತಾಜಾ ತರಕಾರಿಗಳು',
    heroTitleWholesale: 'ಸಗಟು ಮತ್ತು ತರಕಾರಿ ಮಾರುಕಟ್ಟೆ ಪೂರೈಕೆ',
    heroSubRetail: 'ನಿಮ್ಮ ಅಡುಗೆಮನೆ ಅಥವಾ ತರಕಾರಿ ಮಾರುಕಟ್ಟೆಗೆ ನೇರವಾಗಿ ತೋಟದಿಂದ ತಾಜಾ ತರಕಾರಿಗಳು',
    heroSubWholesale:
      'ಮಾರುಕಟ್ಟೆ ವ್ಯಾಪಾರಿಗಳು, ಅಂಗಡಿಗಳು ಮತ್ತು ಹೋಟೆಲ್‌ಗಳಿಗೆ ಕ್ರೇಟ್ ಮತ್ತು ಚೀಲದ ದರಗಳು. ಬಲ್ಕ್ ಪ್ಯಾಕ್ ಆಯ್ಕೆ ಮಾಡಿ ನೇರವಾಗಿ ವಾಟ್ಸಾಪ್‌ಗೆ ಕಳುಹಿಸಿ.',
    trustGrading: 'ನೇರ ತೋಟದ ಗ್ರೇಡಿಂಗ್',
    trustSlotsRetail: 'ಅದೇ ದಿನ ಮತ್ತು ಮರುದಿನ ಬೆಳಗಿನ ಸ್ಲಾಟ್',
    trustSlotsWholesale: 'ಬೆಳಿಗ್ಗೆ 4:30 ಮಂಡಿ ಸ್ಲಾಟ್‌ಗಳು',
    orderDesk: 'ಆರ್ಡರ್ ಡೆಸ್ಕ್',
    morningBox: 'ಬೆಳಗಿನ ಹಾರ್ವೆಸ್ಟ್ ಬಾಕ್ಸ್',
    fresh: 'ತಾಜಾ',
    step1Title: 'ರೀಟೇಲ್ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆಮಾಡಿ',
    step1Desc: 'ಮನೆ ಪ್ಯಾಕ್ ಅಥವಾ 10–50 ಕೆಜಿ ಬಲ್ಕ್ ಕ್ರೇಟ್ ಆಯ್ಕೆಮಾಡಿ.',
    step2Title: 'ತಾಜಾ ತರಕಾರಿಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    step2Desc: '+ Add ಒತ್ತಿರಿ ಮತ್ತು ಪ್ಯಾಕ್ ಅಳತೆಯನ್ನು ಬದಲಾಯಿಸಿ.',
    step3Title: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಕಳುಹಿಸಿ',
    step3Desc: 'ತಕ್ಷಣದ ಬಿಲ್ ನೇರವಾಗಿ ನಮ್ಮ ಆರ್ಡರ್ ಡೆಸ್ಕ್‌ಗೆ ಬರುತ್ತದೆ.',
    searchPlaceholder: 'ಟೊಮೆಟೊ, ಈರುಳ್ಳಿ, ಬೆಂಡೆಕಾಯಿ ಹುಡುಕಿ...',
    shopByCategory: 'ವರ್ಗದ ಪ್ರಕಾರ ಖರೀದಿಸಿ',
    organicOnly: 'ಸಾವಯವ',
    sortRecommended: 'ವಿಂಗಡಿಸಿ: ಪ್ರಮುಖ',
    sortPriceLow: 'ಬೆಲೆ: ಕಡಿಮೆಯಿಂದ ಹೆಚ್ಚು',
    sortPriceHigh: 'ಬೆಲೆ: ಹೆಚ್ಚಿನಿಂದ ಕಡಿಮೆ',
    sortDiscount: 'ಹೆಚ್ಚಿನ ರಿಯಾಯಿತಿ',
    offLabel: 'ರಿಯಾಯಿತಿ',
    repeatLastOrder: 'ಹಿಂದಿನ ಆರ್ಡರ್ ಮರುಕಳಿಸಿ',
    inStockOnly: 'ಲಭ್ಯವಿರುವವು ಮಾತ್ರ',
    cardsView: 'ಕಾರ್ಡ್‌ಗಳು',
    rateBoardView: 'ದರ ಪಟ್ಟಿ',
    itemsCount: 'ವಸ್ತುಗಳು',
    noResults: 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ತರಕಾರಿ ಸಿಗಲಿಲ್ಲ.',
    resetFilters: 'ಫಿಲ್ಟರ್ ಮರುಹೊಂದಿಸಿ',
    categories: {
      all: 'ಎಲ್ಲಾ ತರಕಾರಿಗಳು',
      daily: 'ದೈನಂದಿನ ಅಗತ್ಯಗಳು',
      leafy: 'ಸೊಪ್ಪುಗಳು',
      root: 'ಗೆಡ್ಡೆ ಮತ್ತು ಈರುಳ್ಳಿ',
      gourds: 'ಬೀನ್ಸ್, ಸೋರೆಕಾಯಿ ಮತ್ತು ಬೆಂಡೆ',
      crucifers: 'ಹೂಕೋಸು ಮತ್ತು ಬಟಾಣಿ',
      exotic: 'ಎಕ್ಸಾಟಿಕ್ ಮತ್ತು ಸಲಾಡ್',
      herbs: 'ಮೆಣಸಿನಕಾಯಿ, ಶುಂಠಿ, ನಿಂಬೆ',
      combos: 'ಉಳಿತಾಯ ಬಾಸ್ಕೆಟ್',
    },
    selectPack: 'ಪ್ಯಾಕ್ ಆಯ್ಕೆಮಾಡಿ',
    bulkPack: 'ಸಗಟು ಪ್ಯಾಕ್',
    addBtn: 'ಸೇರಿಸಿ',
    soldOut: 'ಖಾಲಿಯಾಗಿದೆ',
    unavailable: 'ಲಭ್ಯವಿಲ್ಲ',
    inCart: 'ಕಾರ್ಟ್‌ನಲ್ಲಿದೆ',
    rateBoardTitle: 'ಇಂದಿನ ತ್ವರಿತ ಆರ್ಡರ್ ಮತ್ತು ದರ ಪಟ್ಟಿ',
    rateBoardSub: 'ಒಂದೇ ಟೇಬಲ್‌ನಲ್ಲಿ ಎಲ್ಲಾ ತರಕಾರಿಗಳ ಪ್ರಮಾಣವನ್ನು ವೇಗವಾಗಿ ನಮೂದಿಸಿ',
    shareRateList: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ದರ ಪಟ್ಟಿ ಹಂಚಿಕೊಳ್ಳಿ',
    colVegetable: 'ತರಕಾರಿ',
    colGrade: 'ಗ್ರೇಡ್',
    colPackSize: 'ಪ್ಯಾಕ್ ಅಳತೆ',
    colRateKg: 'ದರ / ಕೆಜಿ',
    colPackPrice: 'ಪ್ಯಾಕ್ ಬೆಲೆ',
    colQuickAdd: 'ಸೇರಿಸಿ',
    yourOrder: 'ನಿಮ್ಮ ಆರ್ಡರ್',
    clear: 'ತೆರವುಗೊಳಿಸಿ',
    emptyCartTitle: 'ನಿಮ್ಮ ತರಕಾರಿ ಬುಟ್ಟಿ ಖಾಲಿಯಾಗಿದೆ',
    emptyCartSub:
      'ಕ್ಯಾಟಲಾಗ್‌ನಿಂದ ತಾಜಾ ತರಕಾರಿಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ ನೇರವಾಗಿ ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಕಳುಹಿಸಿ.',
    totalWeight: 'ಒಟ್ಟು ತೂಕ',
    estTotal: 'ಅಂದಾಜು ಒಟ್ಟು ಮೊತ್ತ',
    deliveryDetails: 'ಡೆಲಿವರಿ / ಪಿಕಪ್ ವಿವರಗಳು',
    nameLabel: 'ಹೆಸರು / ಅಂಗಡಿ ಹೆಸರು *',
    phoneLabel: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *',
    orderTypeLabel: 'ಆರ್ಡರ್ ಪ್ರಕಾರ',
    slotLabel: 'ಸಮಯದ ಸ್ಲಾಟ್',
    paymentLabel: 'ಪಾವತಿ ವಿಧಾನ',
    payOnDelivery: 'ಡೆಲಿವರಿ ಸಮಯದಲ್ಲಿ ನಗದು / UPI',
    payNowUpi: 'ಈಗಲೇ UPI ಮೂಲಕ ಪಾವತಿಸಿ (QR / GPay / PhonePe)',
    scanQrTitle: 'QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ ಪಾವತಿಸಲು ಒತ್ತಿರಿ',
    openUpiApp: 'UPI ಆ್ಯಪ್ ತೆರೆಯಿರಿ (GPay / PhonePe)',
    utrLabel: 'UPI ರೆಫರೆನ್ಸ್ / UTR ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ — ಅಥವಾ ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಕಳುಹಿಸಿ)',
    addressLabel: 'ಡೆಲಿವರಿ ವಿಳಾಸ ಮತ್ತು ಲ್ಯಾಂಡ್‌ಮಾರ್ಕ್ *',
    notesLabel: 'ವಿಶೇಷ ಸೂಚನೆಗಳು (ಐಚ್ಛಿಕ)',
    waPreviewTitle: 'ವಾಟ್ಸಾಪ್ ಸಂದೇಶ ಪೂರ್ವವೀಕ್ಷಣೆ',
    orderSentTo: 'ಆರ್ಡರ್ ಮಾಲೀಕ / ಅಡ್ಮಿನ್ ವಾಟ್ಸಾಪ್‌ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ:',
    placeOrderWa: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಿ',
    copyOrderText: 'ಆರ್ಡರ್ ಪಠ್ಯ ಕಾಪಿ ಮಾಡಿ',
    copiedOrderText: 'ಆರ್ಡರ್ ಪಠ್ಯ ಕಾಪಿ ಆಗಿದೆ!',
    orderSuccessToast: 'ವಾಟ್ಸಾಪ್‌ಗೆ ಆರ್ಡರ್ ಕಳುಹಿಸಲಾಗಿದೆ! ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗಿದೆ.',
    videoBadge: 'ಸಂವಾದಾತ್ಮಕ ವೀಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ • 20 ಸೆಕೆಂಡ್',
    videoTitle: 'LuckyBasket ನಲ್ಲಿ ಆನ್‌ಲೈನ್ ಆರ್ಡರ್ ಮಾಡುವುದು ಹೇಗೆಂದು ನೋಡಿ',
    listenAudio: 'ಆಡಿಯೋ ಕೇಳಿ',
    audioOn: 'ಆಡಿಯೋ ಆನ್',
    play: 'ಪ್ಲೇ ಮಾಡಿ',
    pause: 'ವಿರಾಮ',
    playAgain: 'ಮತ್ತೆ ಪ್ಲೇ ಮಾಡಿ',
    replay: 'ರಿಪ್ಲೇ',
    chaptersTitle: 'ವೀಡಿಯೊ ಅಧ್ಯಾಯಗಳು (ಕ್ಲಿಕ್ ಮಾಡಿ)',
    scenes: [
      {
        title: '1. ರೀಟೇಲ್ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಮೋಡ್ ಆಯ್ಕೆಮಾಡಿ',
        badge: 'ಹಂತ 01',
        caption:
          'ಮನೆ ಪ್ಯಾಕ್‌ಗಳಿಗೆ "ಮನೆ ರೀಟೇಲ್" ಅಥವಾ 10–50 ಕೆಜಿ ಕ್ರೇಟ್‌ಗಳಿಗೆ "ತರಕಾರಿ ಮಾರುಕಟ್ಟೆ / ಸಗಟು" ಆಯ್ಕೆಮಾಡಿ.',
      },
      {
        title: '2. ತಾಜಾ ತರಕಾರಿಗಳು ಮತ್ತು ಪ್ಯಾಕ್ ಆಯ್ಕೆಮಾಡಿ',
        badge: 'ಹಂತ 02',
        caption:
          'ಬೆಳಿಗ್ಗೆ ಕೊಯ್ಲು ಮಾಡಿದ ತಾಜಾ ತರಕಾರಿಗಳನ್ನು ನೋಡಿ, ಪ್ಯಾಕ್ ಅಳತೆ ಆರಿಸಿ + Add ಒತ್ತಿರಿ.',
      },
      {
        title: '3. UPI QR ಅಥವಾ ಕ್ಯಾಶ್ ಆನ್ ಡೆಲಿವರಿ ಆಯ್ಕೆಮಾಡಿ',
        badge: 'ಹಂತ 03',
        caption:
          'ಕಾರ್ಟ್ ತೆರೆಯಿರಿ, ಸಮಯವನ್ನು ಆರಿಸಿ ಮತ್ತು UPI QR (9686134760-2@ybl) ಅಥವಾ ಡೆಲಿವರಿ ಸಮಯದಲ್ಲಿ ಪಾವತಿಸಿ.',
      },
      {
        title: '4. ನೇರವಾಗಿ ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಕಳುಹಿಸಿ',
        badge: 'ಹಂತ 04',
        caption:
          '"ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಿ" ಒತ್ತಿರಿ — ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಬಿಲ್ ನೇರವಾಗಿ +91 96861 34760 ಗೆ ಹೋಗುತ್ತದೆ!',
      },
    ],
    ceoCareBadge: 'ನೇರ ನಾಯಕತ್ವ ಮತ್ತು ಗ್ರಾಹಕ ಸೇವೆ',
    ceoHeading: 'ಸಹಾಯ ಬೇಕೇ? ನೇರವಾಗಿ ನನ್ನನ್ನು ಸಂಪರ್ಕಿಸಿ',
    ceoBio:
      'ಸ್ಥಳೀಯ ರೈತರನ್ನು ನೇರವಾಗಿ ಮನೆಗಳು ಮತ್ತು ತರಕಾರಿ ಮಾರುಕಟ್ಟೆಗಳೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಲು ಬದ್ಧರಾಗಿದ್ದೇವೆ. ಪ್ರತಿಯೊಂದು ಕ್ರೇಟ್ ಮತ್ತು ಬುಟ್ಟಿ ಪಾರದರ್ಶಕ ದೈನಂದಿನ ಬೆಲೆ, ನಿಖರ ತೂಕ ಮತ್ತು ಅದೇ ದಿನದ ತಾಜಾತನದ ಭರವಸೆಯೊಂದಿಗೆ ಬರುತ್ತದೆ. ಗುಣಮಟ್ಟ, ಬೆಲೆ ಅಥವಾ ಡೆಲಿವರಿ ಕುರಿತು ಯಾವುದೇ ಸಮಸ್ಯೆ ಇದ್ದರೆ ನೇರವಾಗಿ ನನ್ನನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    directCareActive: 'ನೇರ ಸೇವೆ ಸಕ್ರಿಯವಾಗಿದೆ',
    award1Title: 'ಕೃಷಿ ಶ್ರೇಷ್ಠತೆ 2026',
    award1Sub: 'ಅತ್ಯುತ್ತಮ ಫಾರ್ಮ್-ಟು-ಮಾರ್ಕೆಟ್',
    award2Title: 'ಶೂನ್ಯ-ಮಧ್ಯವರ್ತಿ ಗೋಲ್ಡ್',
    award2Sub: '100% ಪಾರದರ್ಶಕ ಮಂಡಿ ದರ',
    award3Title: '4.9 ★ ತಾಜಾತನ ಸ್ಕೋರ್',
    award3Sub: 'ಮನೆಗಳು ಮತ್ತು ಮಾರುಕಟ್ಟೆಗಳ ನಂಬಿಕೆ',
    mobileCall: 'ಮೊಬೈಲ್ / ಕರೆ',
    whatsappDirect: 'ನೇರ ವಾಟ್ಸಾಪ್',
    emailDirect: 'ನೇರ ಇಮೇಲ್',
    footerQuickLinks: 'ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು',
    footerDispatch: 'ಪೂರೈಕೆ ಮತ್ತು ಪಾವತಿ',
    footerSupportDesk: 'ಆರ್ಡರ್ ಮತ್ತು ಸಹಾಯ ಡೆಸ್ಕ್',
    footerRights: 'ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.',
    askAssistant: 'ಸಹಾಯಕರನ್ನು ಕೇಳಿ',
    closeHelp: 'ಮುಚ್ಚಿ',
    botTitle: 'LuckyBasket ಸಹಾಯಕ',
    botSubtitle: 'ತ್ವರಿತ FAQ ಮತ್ತು ದರ ಸಹಾಯಕ',
    botWelcome:
      'ನಮಸ್ಕಾರ! 👋 LuckyBasket ಗೆ ಸ್ವಾಗತ. ಡೆಲಿವರಿ ಸಮಯ, ಸಗಟು ದರ, ಪಾವತಿ ವಿಧಾನ ಕೇಳಿ ಅಥವಾ ಯಾವುದೇ ತರಕಾರಿ ಹೆಸರನ್ನು ಟೈಪ್ ಮಾಡಿ!',
    botPlaceholder: 'ಪ್ರಶ್ನೆ ಅಥವಾ ತರಕಾರಿ ಹೆಸರು ಬರೆಯಿರಿ...',
    botPrompts: [
      'ಆರ್ಡರ್ ಮಾಡುವುದು ಹೇಗೆ?',
      'ಡೆಲಿವರಿ ಸಮಯ?',
      'ಸಗಟು / ಮಂಡಿ ದರಗಳು?',
      'ಪಾವತಿ ವಿಧಾನಗಳು?',
      'ಆರ್ಡರ್ ಸಮಸ್ಯೆ / CEO ಸಂಪರ್ಕ',
    ],
  },
};

export function getLocalizedVegName(id: string, fallbackName: string, lang: Language): string {
  if (lang === 'en') return fallbackName;
  return VEG_NAME_TRANSLATIONS[id]?.[lang] ?? fallbackName;
}
