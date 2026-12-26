import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Captions,
  CheckCircle2,
  MessageCircle,
  MousePointerClick,
  Pause,
  Play,
  QrCode,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Store,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { getLocalizedVegName, type Language, type Translations } from '../i18n/translations';

interface HowToOrderVideoProps {
  lang: Language;
  t: Translations;
}

const TOTAL_SECONDS = 20;

// Phonetic Kannada fallback used ONLY when the user's device/OS has no native kn-IN voice installed
const KANNADA_PHONETIC_SCENES = [
  'Hanta ondu. Home Retail athava Veg Market mode aayke maadi. Mane pack athava bulk crate ge click maadi.',
  'Hanta eradu. Taaja tarakari mattu pack alate aayke maadi. Basket ge serisalu Add ottiri.',
  'Hanta mooru. Cart tereyiri, samaya aayke maadi mattu UPI QR athava delivery samayadalli paavati maadi.',
  'Hanta naalku. Neravaagi WhatsApp nalli order kalsi. Nimma poorna bill namma order desk ge hoguttade.',
];

export function HowToOrderVideo({ lang, t }: HowToOrderVideoProps) {
  const SCENES = t.scenes;
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [usingPhoneticKn, setUsingPhoneticKn] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const lastSpokenKeyRef = useRef<string>('');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  // Start playing automatically once the user scrolls to the video section
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasEnteredView) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEnteredView(true);
          setIsPlaying(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasEnteredView]);

  const pickVoiceForLanguage = useCallback(
    (targetLang: Language): { voice: SpeechSynthesisVoice | null; isNative: boolean } => {
      const allVoices =
        voices.length > 0
          ? voices
          : typeof window !== 'undefined' && 'speechSynthesis' in window
            ? window.speechSynthesis.getVoices()
            : [];

      if (targetLang === 'hi') {
        const hiVoice =
          allVoices.find(
            (v) =>
              v.lang.toLowerCase().startsWith('hi') &&
              (v.name.toLowerCase().includes('lekha') ||
                v.name.toLowerCase().includes('female') ||
                v.name.toLowerCase().includes('google')),
          ) ?? allVoices.find((v) => v.lang.toLowerCase().startsWith('hi'));
        return { voice: hiVoice ?? null, isNative: Boolean(hiVoice) };
      }

      if (targetLang === 'kn') {
        const knVoice = allVoices.find((v) => v.lang.toLowerCase().startsWith('kn'));
        if (knVoice) return { voice: knVoice, isNative: true };
        // Fallback to Indian/female English voice for phonetic Kannada
        const enFallback =
          allVoices.find((v) => v.name.toLowerCase().includes('samantha')) ??
          allVoices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ??
          allVoices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
          null;
        return { voice: enFallback, isNative: false };
      }

      const preferredFemaleEn = [
        'veena',
        'samantha',
        'victoria',
        'karen',
        'moira',
        'tessa',
        'google uk english female',
        'google us english',
        'microsoft zira',
        'female',
      ];
      for (const name of preferredFemaleEn) {
        const match = allVoices.find(
          (v) =>
            v.name.toLowerCase().includes(name) && v.lang.toLowerCase().startsWith('en'),
        );
        if (match) return { voice: match, isNative: true };
      }
      const enVoice =
        allVoices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ??
        allVoices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
        null;
      return { voice: enVoice, isNative: Boolean(enVoice) };
    },
    [voices],
  );

  const playTransitionChime = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // Ignore Web Audio errors
    }
  }, []);

  const speakScene = useCallback(
    (sceneIdx: number, targetLang: Language) => {
      if (!audioEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      const scene = SCENES[sceneIdx];
      if (!scene) return;

      window.speechSynthesis.cancel();
      playTransitionChime();

      const { voice, isNative } = pickVoiceForLanguage(targetLang);
      let speechText = `${scene.title}. ${scene.caption}`;
      let langCode = targetLang === 'hi' ? 'hi-IN' : targetLang === 'kn' ? 'kn-IN' : 'en-IN';

      if (targetLang === 'kn' && !isNative) {
        setUsingPhoneticKn(true);
        speechText = KANNADA_PHONETIC_SCENES[sceneIdx] ?? speechText;
        langCode = voice?.lang ?? 'en-IN';
      } else {
        setUsingPhoneticKn(false);
        if (voice?.lang) langCode = voice.lang;
      }

      const utterance = new SpeechSynthesisUtterance(speechText);
      if (voice) utterance.voice = voice;
      utterance.lang = langCode;
      utterance.rate = 0.96;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    },
    [SCENES, audioEnabled, pickVoiceForLanguage, playTransitionChime],
  );

  // Playback timer — plays once (0:00 -> 0:20) and stops
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setElapsedSec((prev) => {
        const next = Number((prev + 0.1).toFixed(1));
        if (next >= TOTAL_SECONDS) {
          setIsPlaying(false);
          setHasCompleted(true);
          return TOTAL_SECONDS;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const activeSceneIndex = Math.min(
    SCENES.length - 1,
    Math.floor(elapsedSec >= TOTAL_SECONDS ? TOTAL_SECONDS - 0.1 : elapsedSec / 5),
  );

  // Speak whenever scene or language changes while playing with audio on
  useEffect(() => {
    if (!audioEnabled) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      lastSpokenKeyRef.current = '';
      setUsingPhoneticKn(false);
      return;
    }
    if (!isPlaying) return;

    const key = `${lang}-${activeSceneIndex}`;
    if (lastSpokenKeyRef.current !== key) {
      lastSpokenKeyRef.current = key;
      speakScene(activeSceneIndex, lang);
    }
  }, [activeSceneIndex, audioEnabled, isPlaying, lang, speakScene]);

  // When user switches language in header after video finished, restart in the new language
  useEffect(() => {
    lastSpokenKeyRef.current = '';
    if (hasCompleted) {
      setHasCompleted(false);
      setElapsedSec(0);
      setIsPlaying(true);
    }
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const activeScene = SCENES[activeSceneIndex];
  const progressPct = (elapsedSec / TOTAL_SECONDS) * 100;
  const sceneProgressPct = ((elapsedSec % 5) / 5) * 100;

  const jumpToScene = (idx: number) => {
    lastSpokenKeyRef.current = '';
    setHasCompleted(false);
    setElapsedSec(idx * 5);
    setIsPlaying(true);
    if (audioEnabled) {
      lastSpokenKeyRef.current = `${lang}-${idx}`;
      speakScene(idx, lang);
    }
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    if (hasCompleted || elapsedSec >= TOTAL_SECONDS) {
      lastSpokenKeyRef.current = '';
      setHasCompleted(false);
      setElapsedSec(0);
    }
    setIsPlaying(true);
  };

  const handleReplay = () => {
    lastSpokenKeyRef.current = '';
    setHasCompleted(false);
    setElapsedSec(0);
    setIsPlaying(true);
  };

  const toggleAudio = () => {
    setAudioEnabled((prev) => {
      const next = !prev;
      if (next) {
        lastSpokenKeyRef.current = '';
        if (hasCompleted || elapsedSec >= TOTAL_SECONDS) {
          setHasCompleted(false);
          setElapsedSec(0);
        }
        setIsPlaying(true);
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    return `0:${String(s).padStart(2, '0')}`;
  };

  return (
    <motion.section
      ref={sectionRef}
      id="how-to-order-video"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className="mx-auto mt-10 max-w-7xl px-3 sm:mt-14 sm:px-6"
    >
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg sm:rounded-3xl dark:border-slate-800 dark:bg-slate-900">
        {/* Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-6 sm:py-4 dark:border-slate-800">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#1B6B3A] dark:bg-emerald-950/70 dark:text-emerald-300">
              <Sparkles className="h-3 w-3" />
              {t.videoBadge}
            </span>
            <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
              {t.videoTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={toggleAudio}
              className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-bold transition ${
                audioEnabled
                  ? 'border-[#25D366] bg-[#25D366]/15 text-[#14522C] dark:text-[#25D366]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{audioEnabled ? t.audioOn : t.listenAudio}</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={handlePlayPause}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#14522C] to-emerald-600 px-4 py-2 font-bold text-white shadow-sm hover:shadow-md"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? t.pause : hasCompleted ? t.playAgain : t.play}</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={handleReplay}
              aria-label="Replay video"
              className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.replay}</span>
            </motion.button>
          </div>
        </div>

        {/* Video Stage + Chapter Playlist */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Cinema Stage */}
          <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-[#0d331d] to-slate-900 p-4 text-white sm:min-h-[380px] sm:p-7 lg:col-span-8">
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.18, 0.34, 0.18] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-20 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#25D366]/30 blur-3xl"
            />
            <motion.div
              animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl"
            />

            {/* Top HUD */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-white/85">
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-bold backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#25D366]" />
                  {activeScene.badge}
                </span>
                <span className="hidden font-semibold text-emerald-200 sm:inline">
                  {activeScene.title}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {usingPhoneticKn && audioEnabled && (
                  <span className="rounded-lg bg-amber-500/20 px-2 py-1 text-[10px] font-semibold text-amber-200">
                    Phonetic Kannada Voice
                  </span>
                )}
                <button
                  type="button"
                  onClick={toggleAudio}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition ${
                    audioEnabled
                      ? 'bg-[#25D366] text-slate-950'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  <span>{audioEnabled ? t.audioOn : t.listenAudio}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCaptions((c) => !c)}
                  className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md hover:bg-white/20"
                >
                  <Captions className="h-3.5 w-3.5" />
                  <span>{showCaptions ? 'CC On' : 'CC Off'}</span>
                </button>
              </div>
            </div>

            {/* Animated Phone Mockup Stage */}
            <div className="relative z-10 my-auto flex items-center justify-center py-4">
              <div className="relative w-full max-w-md rounded-3xl border border-white/15 bg-slate-900/80 p-4 shadow-2xl backdrop-blur-xl">
                <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2 text-[10px] text-white/60">
                  <span className="font-bold text-emerald-300">{STORE_CONFIG.storeName}</span>
                  <span className="h-1.5 w-12 rounded-full bg-white/20" />
                  <span>5:30 AM</span>
                </div>

                <AnimatePresence mode="wait">
                  {activeSceneIndex === 0 && (
                    <motion.div
                      key={`scene-0-${lang}`}
                      initial={{ opacity: 0, scale: 0.94, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -10 }}
                      transition={{ duration: 0.35 }}
                      className="relative flex flex-col items-center gap-3 py-3 text-center"
                    >
                      <div className="relative flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 p-1.5">
                        <motion.div
                          animate={{ opacity: [1, 0.7, 1] }}
                          transition={{ duration: 2.2, repeat: Infinity }}
                          className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#1B6B3A] shadow"
                        >
                          🏠 {t.homeRetail}
                        </motion.div>
                        <motion.div
                          animate={{ scale: [1, 1.07, 1] }}
                          transition={{ duration: 1.8, repeat: Infinity }}
                          className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow"
                        >
                          <Store className="h-3.5 w-3.5" />
                          {t.vegMarketBulk}
                        </motion.div>

                        <motion.div
                          animate={{ x: [15, 78, 78], y: [24, 10, 10], scale: [1, 0.85, 1] }}
                          transition={{ duration: 2.4, repeat: Infinity }}
                          className="pointer-events-none absolute text-white drop-shadow-lg"
                        >
                          <MousePointerClick className="h-5 w-5 text-amber-300" />
                        </motion.div>
                      </div>
                      <p className="text-xs font-semibold text-emerald-200">{t.step1Desc}</p>
                    </motion.div>
                  )}

                  {activeSceneIndex === 1 && (
                    <motion.div
                      key={`scene-1-${lang}`}
                      initial={{ opacity: 0, scale: 0.94, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -10 }}
                      transition={{ duration: 0.35 }}
                      className="grid grid-cols-2 gap-3 py-1"
                    >
                      {[
                        {
                          img: './images/tomato.jpg',
                          name: getLocalizedVegName('tomato-country', 'Country Tomato', lang),
                          price: '₹34 / 1 kg',
                          qty: `${t.inCart} ×2`,
                        },
                        {
                          img: './images/basket.jpg',
                          name: getLocalizedVegName('family-basket', 'Weekly Family Veg Box', lang),
                          price: '₹229 / 6 kg',
                          qty: `+ ${t.addBtn}`,
                        },
                      ].map((card, i) => (
                        <motion.div
                          key={card.name}
                          initial={{ y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: i * 0.2 }}
                          className="overflow-hidden rounded-2xl bg-white p-2 text-slate-900 shadow-lg"
                        >
                          <img
                            src={card.img}
                            alt={card.name}
                            className="h-20 w-full rounded-xl object-cover"
                          />
                          <p className="mt-1.5 truncate text-xs font-extrabold">{card.name}</p>
                          <div className="mt-1 flex items-center justify-between">
                            <span className="text-[11px] font-bold text-[#1B6B3A]">{card.price}</span>
                            <motion.span
                              animate={{ scale: [1, 1.12, 1] }}
                              transition={{ duration: 1.3, delay: i * 0.4, repeat: Infinity }}
                              className="rounded-lg bg-[#1B6B3A] px-2 py-0.5 text-[10px] font-bold text-white"
                            >
                              {card.qty}
                            </motion.span>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}

                  {activeSceneIndex === 2 && (
                    <motion.div
                      key={`scene-2-${lang}`}
                      initial={{ opacity: 0, scale: 0.94, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -10 }}
                      transition={{ duration: 0.35 }}
                      className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-3.5"
                    >
                      <motion.div
                        animate={{ scale: [1, 1.07, 1], rotate: [0, -2, 2, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-white text-slate-900 shadow-md"
                      >
                        <QrCode className="h-12 w-12 text-[#1B6B3A]" />
                      </motion.div>
                      <div className="space-y-1.5 text-left">
                        <p className="text-xs font-extrabold text-white">{t.payNowUpi}</p>
                        <p className="text-[11px] font-semibold text-emerald-300">
                          UPI: {STORE_CONFIG.upiId}
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1 text-[10px] font-extrabold text-slate-950">
                          <ShoppingBag className="h-3 w-3" />
                          {t.trustSlotsRetail}
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {activeSceneIndex === 3 && (
                    <motion.div
                      key={`scene-3-${lang}`}
                      initial={{ opacity: 0, scale: 0.94, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -10 }}
                      transition={{ duration: 0.35 }}
                      className="flex flex-col items-center gap-2.5 py-2 text-center"
                    >
                      <div className="relative flex items-center justify-center">
                        <motion.span
                          animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="absolute h-14 w-14 rounded-full bg-[#25D366]"
                        />
                        <motion.div
                          animate={{ scale: [1, 1.08, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-slate-950 shadow-lg"
                        >
                          <MessageCircle className="h-7 w-7" />
                        </motion.div>
                      </div>
                      <div className="rounded-xl border border-emerald-400/30 bg-emerald-950/90 px-4 py-2 text-xs">
                        <p className="flex items-center justify-center gap-1.5 font-bold text-[#25D366]">
                          <CheckCircle2 className="h-4 w-4" />
                          {t.placeOrderWa} ({STORE_CONFIG.displayPhone})
                        </p>
                        <p className="mt-0.5 text-[11px] text-white/80">{t.orderSuccessToast}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Captions + Master Scrubber */}
            <div className="relative z-10 space-y-2.5">
              {showCaptions && (
                <motion.div
                  key={`${lang}-${activeSceneIndex}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-white/10 bg-black/55 px-3.5 py-2 text-center text-xs text-white backdrop-blur-md"
                >
                  <span className="font-bold text-emerald-300">{activeScene.title}: </span>
                  <span>{activeScene.caption}</span>
                </motion.div>
              )}

              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold tabular-nums text-white/80">
                  {formatTime(elapsedSec)} / {formatTime(TOTAL_SECONDS)}
                </span>
                <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#25D366] to-amber-400 transition-all duration-100"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Chapter Playlist */}
          <div className="flex flex-col justify-between border-t border-slate-100 bg-slate-50/70 p-4 lg:col-span-4 lg:border-t-0 lg:border-l dark:border-slate-800 dark:bg-slate-800/40">
            <div className="space-y-2.5">
              <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.chaptersTitle}
              </p>
              {SCENES.map((scene, idx) => {
                const active = idx === activeSceneIndex;
                return (
                  <motion.button
                    key={`${lang}-${idx}`}
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => jumpToScene(idx)}
                    className={`relative w-full overflow-hidden rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-[#1B6B3A] bg-emerald-50/85 shadow-2xs dark:border-emerald-500 dark:bg-emerald-950/50'
                        : 'border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-700/80 dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold ${
                          active
                            ? 'text-[#1B6B3A] dark:text-emerald-300'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {scene.title}
                      </span>
                      <span className="text-[11px] font-semibold tabular-nums text-slate-400">
                        0:{String(idx * 5).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {scene.caption}
                    </p>
                    {active && (
                      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-emerald-200/60 dark:bg-emerald-900">
                        <div
                          style={{ width: `${sceneProgressPct}%` }}
                          className="h-full rounded-full bg-[#1B6B3A] transition-all duration-100 dark:bg-[#25D366]"
                        />
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
