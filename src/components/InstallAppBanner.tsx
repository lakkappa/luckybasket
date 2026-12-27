import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Share, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'luckybasket_pwa_dismissed_v1';

export function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [isIosSafari, setIsIosSafari] = useState(true);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

    // Also skip inside Capacitor native wrapper
    const isCapacitor = Boolean((window as Window & { Capacitor?: unknown }).Capacitor);

    if (standalone || isCapacitor) {
      setIsInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua) || (ua.includes('mac') && 'ontouchend' in document);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
    if (isIos) {
      setShowIosGuide(true);
      setIsIosSafari(isSafari);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const visible = !isInstalled && !dismissed && (Boolean(deferredPrompt) || showIosGuide);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-900 px-4 py-3 text-white shadow-md dark:border-slate-700"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-amber-300">
              <Smartphone className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold sm:text-sm">
                Install LuckyBasket Mobile App (Free)
              </p>
              {deferredPrompt ? (
                <p className="text-[11px] text-slate-200">
                  Add to your home screen for 1-tap full-screen access on phone &amp; desktop.
                </p>
              ) : (
                <p className="flex flex-wrap items-center gap-1 text-[11px] text-slate-200">
                  {isIosSafari ? (
                    <>
                      Tap <Share className="inline h-3.5 w-3.5 text-amber-300" /> <strong>Share</strong> →{' '}
                      <strong>Add to Home Screen</strong> to install on iPhone/iPad.
                    </>
                  ) : (
                    <>
                      Open in <strong>Safari</strong> and tap <Share className="inline h-3.5 w-3.5 text-amber-300" />{' '}
                      <strong>Share → Add to Home Screen</strong> to install on iPhone.
                    </>
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {deferredPrompt && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-sm transition hover:bg-[#1ebe5d]"
              >
                <Download className="h-3.5 w-3.5" />
                Install App
              </button>
            )}
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss install banner"
              className="rounded-xl p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
