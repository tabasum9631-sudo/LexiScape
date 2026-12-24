import React from 'react';
import { WifiOff } from 'lucide-react';
import { UI_STRINGS } from '../data/localization';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { LanguageCode } from '../types/game';

interface OfflineIndicatorProps {
  language: LanguageCode;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ language }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  const strings = UI_STRINGS[language];

  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute top-14 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/95 border border-amber-400/40 text-amber-300 text-xs font-medium shadow-xl backdrop-blur-md animate-banner-pop"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span className="whitespace-nowrap">{strings.offlineNotice}</span>
    </div>
  );
};
