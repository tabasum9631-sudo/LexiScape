import React, { useState } from 'react';
import { Download, Share2, Smartphone, X } from 'lucide-react';
import { UI_STRINGS } from '../data/localization';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LanguageCode } from '../types/game';

interface PWAInstallButtonProps {
  language: LanguageCode;
  variant?: 'icon' | 'pill' | 'row';
  accentColor?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'icon',
  accentColor = '#D946EF',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running inside an installed PWA / standalone window, hide
  if (isInstalled) {
    return null;
  }

  // Only show if browser supports beforeinstallprompt OR is an iOS device
  if (!isInstallable && !isIOS) {
    return null;
  }

  const strings = UI_STRINGS[language];

  const handleClick = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }
    await install();
  };

  return (
    <>
      {variant === 'icon' && (
        <button
          type="button"
          onClick={handleClick}
          title={isIOS ? strings.installIOS : strings.installApp}
          aria-label={isIOS ? strings.installIOS : strings.installApp}
          className="w-11 h-11 rounded-full bg-slate-950/50 hover:bg-slate-950/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white transition-transform active:scale-95 cursor-pointer"
        >
          <Download className="w-5 h-5 text-amber-300" />
        </button>
      )}

      {variant === 'pill' && (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950/60 hover:bg-slate-950/80 backdrop-blur-md border border-white/20 text-xs font-display font-bold text-white shadow-lg transition-transform active:scale-95 cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-amber-400" />
          <span>{isIOS ? strings.installIOS : strings.installApp}</span>
        </button>
      )}

      {variant === 'row' && (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-between rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2.5 text-white transition-colors hover:bg-white/5 cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Download className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium">{isIOS ? strings.installIOS : strings.installApp}</span>
          </div>
          <span
            className="px-3 py-1 rounded-lg text-xs font-bold text-white shadow-sm"
            style={{ backgroundColor: accentColor }}
          >
            PWA
          </span>
        </button>
      )}

      {/* iOS Safari Guided Install Modal */}
      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={() => setShowIOSGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label={strings.installIOSTitle}
        >
          <div
            className="w-full max-w-[340px] rounded-2xl bg-slate-900 border border-white/15 p-5 shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <h3 className="font-display text-base font-bold">{strings.installIOSTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                aria-label={strings.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-xs text-slate-300 mb-5 leading-relaxed">
              <li className="flex items-start gap-2.5 bg-white/5 p-2.5 rounded-xl border border-white/5">
                <Share2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>1. {strings.installIOSStep1}</span>
              </li>
              <li className="flex items-start gap-2.5 bg-white/5 p-2.5 rounded-xl border border-white/5">
                <Smartphone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>2. {strings.installIOSStep2}</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl font-display text-xs font-bold text-white transition-transform active:scale-95 cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              {strings.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
