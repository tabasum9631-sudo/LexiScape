import React from 'react';
import { CHAPTERS, LANGUAGE_LABELS, UI_STRINGS } from '../data/localization';
import { LanguageCode, LevelTheme } from '../types/game';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  language: LanguageCode;
  currentLevel: number;
  coins: number;
  chapterId: number;
  theme: LevelTheme;
  onStart: () => void;
  onSelectLanguage: (lang: LanguageCode) => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  language,
  currentLevel,
  coins,
  chapterId,
  theme,
  onStart,
  onSelectLanguage,
}) => {
  const strings = UI_STRINGS[language];
  const chapter = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];
  const languages: LanguageCode[] = ['en', 'es', 'de', 'fr', 'pt'];

  return (
    <div className="relative z-10 flex flex-col justify-between h-full px-6 py-8 text-white">
      {/* Top Language Quick Tabs */}
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-950/55 backdrop-blur-md border border-white/15">
          {languages.map((code) => {
            const active = code === language;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onSelectLanguage(code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'bg-white text-slate-900 shadow-sm' : 'text-white/75 hover:text-white'
                }`}
              >
                {LANGUAGE_LABELS[code].code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Center Lockup over Calm Negative Space */}
      <div className="flex flex-col items-center text-center my-auto">
        <svg
          width="248"
          height="92"
          viewBox="0 0 248 92"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-3 drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
          aria-label="LexiScape"
        >
          {/* Decorative interlocking crossword mini-tiles */}
          <rect x="86" y="4" width="22" height="22" rx="6" fill={theme.tileBg} stroke="white" strokeWidth="1.5" />
          <text x="97" y="19" textAnchor="middle" fill="white" fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
            L
          </text>
          <rect x="112" y="4" width="22" height="22" rx="6" fill="rgba(255,255,255,0.92)" />
          <text x="123" y="19" textAnchor="middle" fill="#1E293B" fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
            E
          </text>
          <rect x="138" y="4" width="22" height="22" rx="6" fill={theme.tileBg} stroke="white" strokeWidth="1.5" />
          <text x="149" y="19" textAnchor="middle" fill="white" fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
            X
          </text>
          <text
            x="124"
            y="72"
            textAnchor="middle"
            fill="white"
            fontSize="40"
            fontWeight="800"
            letterSpacing="-1"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            LexiScape
          </text>
        </svg>

        <p className="text-sm text-white/85 max-w-[280px] leading-relaxed mb-6 drop-shadow">
          {strings.tagline}
        </p>

        {/* Clean Unboxed Progress Metadata */}
        <div className="flex items-center justify-center gap-2.5 text-sm font-medium text-white/90 mb-8 tabular-nums">
          <span>{strings.levelLabel(currentLevel)}</span>
          <span aria-hidden="true" className="text-white/45">·</span>
          <span>{chapter.names[language]}</span>
          <span aria-hidden="true" className="text-white/45">·</span>
          <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
            </svg>
            {coins}
          </span>
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onStart}
          className="w-full max-w-[260px] py-4 px-8 rounded-2xl font-display text-lg font-extrabold text-white transition-transform active:scale-95 hover:brightness-105 cursor-pointer"
          style={{
            backgroundColor: theme.tileBg,
            boxShadow: `0 5px 0 ${theme.tileShadow}, 0 16px 32px rgba(0,0,0,0.42)`,
          }}
        >
          {currentLevel === 1 ? strings.startGame : strings.continueLevel(currentLevel)}
        </button>

        {/* PWA Install Button (renders when installable) */}
        <div className="mt-3">
          <PWAInstallButton language={language} variant="pill" accentColor={theme.tileBg} />
        </div>
      </div>

      {/* Flat Control Hint Line */}
      <p className="text-center text-xs text-white/65 tracking-tight">
        {strings.controlHint}
      </p>
    </div>
  );
};
