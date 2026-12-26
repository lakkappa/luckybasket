import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { getLocalizedVegName, type Language, type Translations } from '../i18n/translations';
import type { OrderMode, VegetableItem } from '../types/store';
import { getPacksForMode } from '../utils/whatsapp';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  whatsappLink?: string;
}

interface StaticChatbotProps {
  vegetables: VegetableItem[];
  mode: OrderMode;
  lang: Language;
  t: Translations;
  hasMobileCartBar?: boolean;
}

function getStaticBotReply(
  query: string,
  vegetables: VegetableItem[],
  mode: OrderMode,
): Omit<ChatMessage, 'id' | 'sender'> {
  const q = query.trim().toLowerCase();

  // Check if user asked about a specific vegetable in the catalog
  const matchedVeg = vegetables.find(
    (v) =>
      q.includes(v.name.toLowerCase()) ||
      v.name
        .toLowerCase()
        .split(' ')
        .some((word) => word.length > 3 && q.includes(word)) ||
      (v.localName &&
        v.localName
          .toLowerCase()
          .split(/[\s/]+/)
          .some((word) => word.length > 3 && q.includes(word))),
  );

  if (matchedVeg) {
    const retailPack = getPacksForMode(matchedVeg, 'retail')[0];
    const wholesalePack = getPacksForMode(matchedVeg, 'wholesale')[0];
    const status = matchedVeg.inStock ? 'In Stock ✅' : 'Currently Sold Out ❌';
    const localTitle = getLocalizedVegName(matchedVeg.id, matchedVeg.name, 'en');
    return {
      text: `${localTitle} (${matchedVeg.grade}) — ${status}\n• Retail: ${STORE_CONFIG.currencySymbol}${retailPack?.price} / ${retailPack?.label}\n• Wholesale: ${STORE_CONFIG.currencySymbol}${wholesalePack?.price} / ${wholesalePack?.label}\nOrigin: ${matchedVeg.origin}`,
    };
  }

  if (q.includes('order') && (q.includes('how') || q.includes('place'))) {
    return {
      text: `Ordering on ${STORE_CONFIG.storeName} is simple:\n1. Pick Home Retail or Veg Market / Bulk at the top.\n2. Tap + Add on your vegetables.\n3. Open Cart and click "Place Order on WhatsApp" — your itemized bill goes straight to ${STORE_CONFIG.displayPhone}!`,
    };
  }

  if (q.includes('slot') || q.includes('delivery') || q.includes('time') || q.includes('when')) {
    return {
      text: `Delivery Slots (${mode === 'wholesale' ? 'Veg Market' : 'Home Retail'}):\n• Home Retail: 7:00 AM–10:00 AM & 4:30 PM–7:30 PM\n• Veg Market / Bulk: Early Mandi 4:30 AM–7:00 AM & Mid-Day 11:00 AM–2:00 PM\n• Farm Pickup is also available!`,
    };
  }

  if (q.includes('wholesale') || q.includes('bulk') || q.includes('mandi') || q.includes('market') || q.includes('rate')) {
    return {
      text: `Switch to "Veg Market / Bulk" in the header or click "Rate Board" to see 10kg–50kg crate & sack prices! You can also share today's full rate list directly to WhatsApp.`,
    };
  }

  if (q.includes('pay') || q.includes('upi') || q.includes('cash') || q.includes('cod')) {
    return {
      text: `We accept:\n• Cash / UPI on Delivery\n• Advance UPI (${STORE_CONFIG.displayPhone})\nYou can choose your preferred option right inside the Cart checkout form.`,
    };
  }

  if (
    q.includes('issue') ||
    q.includes('problem') ||
    q.includes('ceo') ||
    q.includes('contact') ||
    q.includes('help') ||
    q.includes('complaint') ||
    q.includes('phone')
  ) {
    return {
      text: `You can reach ${STORE_CONFIG.ceo.name} (${STORE_CONFIG.ceo.title}) directly:\n📞 Mobile / WhatsApp: ${STORE_CONFIG.ceo.phone}\n✉️ Email: ${STORE_CONFIG.ceo.email}`,
      whatsappLink: `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
        `Hello ${STORE_CONFIG.ceo.name}, I need help with an order on ${STORE_CONFIG.storeName}.`,
      )}`,
    };
  }

  return {
    text: `Thanks for asking! Try tapping one of the quick questions below, type a vegetable name (like "Tomato" or "Onion") for today's rate, or message us directly on WhatsApp.`,
    whatsappLink: `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
      `Hi ${STORE_CONFIG.storeName}, I have a question: ${query}`,
    )}`,
  };
}

export function StaticChatbot({
  vegetables,
  mode,
  lang,
  t,
  hasMobileCartBar = false,
}: StaticChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: t.botWelcome,
    },
  ]);

  useEffect(() => {
    setMessages([
      {
        id: `welcome-${lang}`,
        sender: 'bot',
        text: t.botWelcome,
      },
    ]);
  }, [lang, t.botWelcome]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = getStaticBotReply(trimmed, vegetables, mode);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      ...reply,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div
      className={`fixed left-3 z-40 sm:bottom-6 sm:left-6 ${
        hasMobileCartBar ? 'bottom-24' : 'bottom-4'
      }`}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chatbot-window"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="mb-3 flex h-[430px] w-[330px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#14522C] via-[#1B6B3A] to-emerald-600 px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">
                    {t.botTitle}
                  </p>
                  <p className="flex items-center gap-1 text-[10px] text-emerald-100">
                    <Sparkles className="h-2.5 w-2.5" />
                    {t.botSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-2.5 overflow-y-auto bg-slate-50/70 p-3.5 text-xs dark:bg-slate-950/60">
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 leading-relaxed shadow-2xs ${
                      m.sender === 'user'
                        ? 'rounded-br-sm bg-[#1B6B3A] text-white'
                        : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.whatsappLink && (
                      <a
                        href={m.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-[#1ebe5d]"
                      >
                        <MessageCircle className="h-3 w-3" />
                        Chat on WhatsApp
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
              {t.botPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-[#1B6B3A] transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.botPlaceholder}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#1B6B3A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1B6B3A] text-white transition hover:bg-[#14522C]"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Toggle FAQ Assistant"
        className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#14522C] via-[#1B6B3A] to-emerald-600 px-3 py-2 text-[11px] font-bold text-white shadow-lg shadow-emerald-900/25 ring-2 ring-white/80 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs dark:ring-slate-900"
      >
        <Bot className="h-4 w-4" />
        <span className={hasMobileCartBar && !isOpen ? 'hidden sm:inline' : 'inline'}>
          {isOpen ? t.closeHelp : t.askAssistant}
        </span>
      </motion.button>
    </div>
  );
}
