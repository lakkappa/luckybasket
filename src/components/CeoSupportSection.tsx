import { motion } from 'framer-motion';
import { Award, Mail, MessageCircle, Phone, ShieldCheck, Star, Trophy } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import type { Translations } from '../i18n/translations';

interface CeoSupportSectionProps {
  t: Translations;
}

export function CeoSupportSection({ t }: CeoSupportSectionProps) {
  const { ceo, storeName } = STORE_CONFIG;

  const directWhatsAppUrl = `https://wa.me/${ceo.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${ceo.name}, I am reaching out regarding an order/inquiry on ${storeName}.`,
  )}`;

  const contactCards = [
    {
      label: t.mobileCall,
      value: ceo.phone,
      href: `tel:${ceo.phone.replace(/\s+/g, '')}`,
      icon: Phone,
      external: false,
      wrapperClass:
        'border-slate-200 bg-slate-50/80 hover:border-emerald-300 hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-800/70 dark:hover:border-emerald-500',
      iconBoxClass: 'bg-emerald-100 text-[#1B6B3A] dark:bg-emerald-950 dark:text-emerald-300',
      labelClass: 'text-slate-400',
    },
    {
      label: t.whatsappDirect,
      value: ceo.phone,
      href: directWhatsAppUrl,
      icon: MessageCircle,
      external: true,
      wrapperClass:
        'border-emerald-200 bg-emerald-50/70 hover:border-[#25D366] hover:bg-emerald-50 dark:border-emerald-900/70 dark:bg-emerald-950/35 dark:hover:border-[#25D366]',
      iconBoxClass: 'bg-[#25D366] text-slate-950 shadow-xs',
      labelClass: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: t.emailDirect,
      value: ceo.email,
      href: `mailto:${ceo.email}`,
      icon: Mail,
      external: false,
      wrapperClass:
        'border-slate-200 bg-slate-50/80 hover:border-amber-300 hover:bg-amber-50/40 dark:border-slate-800 dark:bg-slate-800/70 dark:hover:border-amber-500',
      iconBoxClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
      labelClass: 'text-slate-400',
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="mx-auto mt-10 max-w-7xl px-3 sm:mt-14 sm:px-6"
      aria-labelledby="ceo-support-heading"
    >
      <div className="relative overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-md sm:rounded-3xl dark:border-slate-800 dark:bg-slate-900">
        {/* Ambient Animated Background Blobs */}
        <motion.div
          animate={{ scale: [1, 1.14, 1], opacity: [0.14, 0.25, 0.14] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-400/30 blur-3xl dark:bg-emerald-600/20"
        />
        <motion.div
          animate={{ scale: [1.08, 1, 1.08], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-amber-300/30 blur-3xl dark:bg-amber-600/15"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-5 p-4 sm:gap-6 sm:p-8 lg:grid-cols-12 lg:gap-10">
          {/* CEO Portrait with Gentle Float & Hover Zoom */}
          <motion.div
            initial={{ opacity: 0, x: -28, rotate: -1.5 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            className="lg:col-span-4"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.02 }}
              className="group relative mx-auto max-w-[240px] overflow-hidden rounded-2xl border-2 border-emerald-500/20 bg-slate-100 shadow-lg sm:max-w-xs lg:max-w-none dark:border-emerald-500/30 dark:bg-slate-800"
            >
              <img
                src={ceo.photo}
                alt={`${ceo.name} — ${ceo.title}`}
                loading="lazy"
                className="aspect-[4/4.5] w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />

              {/* Live Direct Care Pill */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <motion.span
                  animate={{ scale: [1, 1.4, 1], opacity: [0.75, 1, 0.75] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-2 w-2 rounded-full bg-[#25D366]"
                />
                <span>{t.directCareActive}</span>
              </div>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent p-4 text-white">
                <p className="text-base font-extrabold leading-tight">{ceo.name}</p>
                <p className="text-xs font-medium text-emerald-300">
                  {ceo.title} • {storeName}
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Bio & Staggered Direct Escalation Contacts */}
          <div className="space-y-4 lg:col-span-8">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#1B6B3A] dark:bg-emerald-950/70 dark:text-emerald-300"
            >
              <ShieldCheck className="h-4 w-4" />
              {t.ceoCareBadge}
            </motion.span>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.08 }}
            >
              <h2
                id="ceo-support-heading"
                className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
              >
                {t.ceoHeading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {t.ceoBio}
              </p>
            </motion.div>

            {/* Award-Winning & Recognition Strip */}
            <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-3">
              {[
                {
                  icon: Trophy,
                  title: t.award1Title,
                  sub: t.award1Sub,
                  tone: 'border-amber-300/80 bg-gradient-to-br from-amber-50 to-yellow-50/70 text-amber-900 dark:border-amber-700/60 dark:from-amber-950/50 dark:to-yellow-950/30 dark:text-amber-200',
                  iconTone: 'bg-amber-400/25 text-amber-700 dark:text-amber-300',
                },
                {
                  icon: Award,
                  title: t.award2Title,
                  sub: t.award2Sub,
                  tone: 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50/60 text-emerald-900 dark:border-emerald-800/60 dark:from-emerald-950/50 dark:to-teal-950/30 dark:text-emerald-200',
                  iconTone: 'bg-emerald-500/20 text-[#1B6B3A] dark:text-emerald-300',
                },
                {
                  icon: Star,
                  title: t.award3Title,
                  sub: t.award3Sub,
                  tone: 'border-slate-200 bg-gradient-to-br from-slate-50 to-white text-slate-900 dark:border-slate-700 dark:from-slate-800/80 dark:to-slate-900 dark:text-slate-100',
                  iconTone: 'bg-amber-400/20 text-amber-600 dark:text-amber-300',
                },
              ].map((badge, idx) => (
                <motion.div
                  key={badge.title}
                  initial={{ opacity: 0, scale: 0.92, y: 10 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + idx * 0.08, type: 'spring', stiffness: 320, damping: 24 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3 shadow-2xs ${badge.tone}`}
                >
                  <motion.div
                    animate={{ rotate: [0, -6, 6, 0] }}
                    transition={{ duration: 4, repeat: Infinity, delay: idx * 0.6 }}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${badge.iconTone}`}
                  >
                    <badge.icon className="h-4 w-4" />
                  </motion.div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold leading-tight">
                      {badge.title}
                    </p>
                    <p className="truncate text-[11px] opacity-80">{badge.sub}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Staggered Interactive Contact Cards */}
            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
              {contactCards.map((card, idx) => (
                <motion.a
                  key={card.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.14 + idx * 0.08, duration: 0.35 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  href={card.href}
                  target={card.external ? '_blank' : undefined}
                  rel={card.external ? 'noopener noreferrer' : undefined}
                  className={`group flex items-center gap-3 rounded-2xl border p-3.5 shadow-2xs transition ${card.wrapperClass}`}
                >
                  <motion.div
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.35 }}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110 ${card.iconBoxClass}`}
                  >
                    <card.icon className="h-4 w-4" />
                  </motion.div>
                  <div className="min-w-0">
                    <p className={`text-[11px] font-semibold uppercase tracking-wide ${card.labelClass}`}>
                      {card.label}
                    </p>
                    <p className="truncate text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                      {card.value}
                    </p>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
