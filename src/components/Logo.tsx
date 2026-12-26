import { motion } from 'framer-motion';

interface LogoProps {
  compact?: boolean;
  farmDirectLabel?: string;
  subtitle?: string;
}

export function Logo({
  compact = false,
  farmDirectLabel = 'Farm Direct',
  subtitle = 'Fresh Farm & Mandi Direct',
}: LogoProps) {
  return (
    <div className={`flex items-center ${compact ? 'gap-2 sm:gap-3' : 'gap-3'}`}>
      {/* Bespoke LuckyBasket SVG Emblem */}
      <motion.div
        whileHover={{ rotate: [0, -6, 6, 0], scale: 1.06 }}
        transition={{ duration: 0.4 }}
        className={`relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F3D22] via-[#1B6B3A] to-emerald-500 shadow-md shadow-emerald-900/20 ring-2 ring-emerald-500/25 ${
          compact ? 'h-9 w-9 p-1.5 sm:h-11 sm:w-11 sm:p-2' : 'h-11 w-11 p-2'
        }`}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          {/* Left & Right Fresh Leaves */}
          <path
            d="M24 21C16 21 12 14 14 8C20 8 24 13 24 21Z"
            fill="#86EFAC"
          />
          <path
            d="M24 21C32 21 37 13 35 6C28 6 24 12 24 21Z"
            fill="#4ADE80"
          />
          {/* Center Stem */}
          <path
            d="M24 23V12"
            stroke="#ECFDF5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Basket Handle / Rim */}
          <rect x="8" y="22" width="32" height="5" rx="2.5" fill="#FBBF24" />
          {/* Woven Basket Body */}
          <path
            d="M11 27H37L34.2 38.5C33.7 40.5 31.9 42 29.8 42H18.2C16.1 42 14.3 40.5 13.8 38.5L11 27Z"
            fill="#FFFFFF"
            fillOpacity="0.95"
          />
          {/* Basket Weave Lines */}
          <path
            d="M18 31.5V37.5M24 31.5V37.5M30 31.5V37.5"
            stroke="#1B6B3A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        {/* Live Freshness Dot */}
        <motion.span
          animate={{ scale: [1, 1.35, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#25D366] dark:border-slate-900"
        />
      </motion.div>

      {/* Wordmark */}
      <div>
        <div className="flex items-center gap-2">
          <span
            className={`font-extrabold tracking-tight leading-none text-slate-900 dark:text-white ${
              compact ? 'text-base sm:text-xl' : 'text-xl'
            }`}
          >
            Lucky
            <span className="bg-gradient-to-r from-[#1B6B3A] to-emerald-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-lime-300">
              Basket
            </span>
          </span>
          {!compact && (
            <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1B6B3A] md:inline-flex dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
              {farmDirectLabel}
            </span>
          )}
        </div>
        <p
          className={`mt-1 font-medium tracking-wide text-slate-500 dark:text-slate-400 ${
            compact ? 'hidden text-[11px] sm:block' : 'text-[11px]'
          }`}
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
}
