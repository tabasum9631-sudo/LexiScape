import React, { useState } from 'react';
import { Check, Maximize2, Minimize2, RotateCcw, Sparkles, Star, Volume2, VolumeX, X } from 'lucide-react';
import { CHAPTERS, LANGUAGE_LABELS, UI_STRINGS } from '../data/localization';
import { useFullscreen } from '../hooks/useFullscreen';
import { LanguageCode, LevelTheme } from '../types/game';
import { PWAInstallButton } from './PWAInstallButton';

interface BonusWordsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bonusWords: string[];
  language: LanguageCode;
  theme: LevelTheme;
}

export const BonusWordsModal: React.FC<BonusWordsModalProps> = ({
  isOpen,
  onClose,
  bonusWords,
  language,
  theme,
}) => {
  if (!isOpen) return null;
  const strings = UI_STRINGS[language];

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={strings.bonusWordsTitle}
    >
      <div
        className="w-full max-w-[360px] rounded-2xl bg-slate-900/95 border border-white/15 p-5 shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${theme.tileBg}33`, color: '#FBBF24' }}
            >
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">{strings.bonusWordsTitle}</h2>
              <p className="text-xs text-slate-400 tabular-nums">
                {bonusWords.length} · {strings.bonusRewardBanner}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={strings.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-300 mb-4 leading-relaxed">{strings.bonusWordsSubtitle}</p>

        <div className="max-h-56 overflow-y-auto rounded-xl bg-slate-950/60 border border-white/10 p-3">
          {bonusWords.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-8 px-3">{strings.bonusWordsEmpty}</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {bonusWords.map((word) => (
                <div
                  key={word}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/5 border border-white/10"
                >
                  <span className="font-display text-sm font-bold tracking-wide text-white">{word}</span>
                  <span className="text-[11px] font-semibold text-amber-400 tabular-nums">+5</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full py-2.5 rounded-xl font-display text-sm font-bold text-white transition-transform active:scale-95 cursor-pointer"
          style={{ backgroundColor: theme.tileBg }}
        >
          {strings.close}
        </button>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  muted: boolean;
  onToggleMute: () => void;
  currentLevel: number;
  highestUnlockedLevel: number;
  completedLevels: number[];
  onSelectLevel: (level: number) => void;
  onResetLanguage: () => void;
  theme: LevelTheme;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  language,
  onSelectLanguage,
  muted,
  onToggleMute,
  currentLevel,
  highestUnlockedLevel,
  completedLevels,
  onSelectLevel,
  onResetLanguage,
  theme,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const { isFullscreen, isSupported: isFullscreenSupported, toggleFullscreen } = useFullscreen();
  if (!isOpen) return null;

  const strings = UI_STRINGS[language];
  const languages: LanguageCode[] = ['en', 'es', 'de', 'fr', 'pt'];
  const completedSet = new Set(completedLevels);

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    onResetLanguage();
    onClose();
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      onClick={() => {
        setConfirmReset(false);
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={strings.settingsTitle}
    >
      <div
        className="w-full max-w-[380px] max-h-[88vh] overflow-y-auto rounded-2xl bg-slate-900/95 border border-white/15 p-5 shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold">{strings.settingsTitle}</h2>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={strings.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Toggle */}
        <div className="mb-5">
          <label className="block text-xs font-medium text-slate-300 mb-2">{strings.languageLabel}</label>
          <div className="grid grid-cols-5 gap-1.5 bg-slate-950/70 p-1 rounded-xl border border-white/10">
            {languages.map((code) => {
              const active = code === language;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onSelectLanguage(code);
                  }}
                  className={`py-2 rounded-lg text-xs font-display font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-white shadow-sm' : 'text-slate-400 hover:text-white'
                  }`}
                  style={active ? { backgroundColor: theme.tileBg } : undefined}
                  title={LANGUAGE_LABELS[code].nativeName}
                >
                  {LANGUAGE_LABELS[code].code}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-slate-400">{LANGUAGE_LABELS[language].nativeName}</p>
        </div>

        {/* Sound Effects Toggle */}
        <div className="mb-5 flex items-center justify-between rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            <span className="text-sm font-medium">{strings.soundLabel}</span>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              muted ? 'bg-slate-800 text-slate-300' : 'bg-emerald-500 text-slate-950'
            }`}
          >
            {muted ? strings.soundOff : strings.soundOn}
          </button>
        </div>

        {/* Fullscreen Mode Toggle */}
        {isFullscreenSupported && (
          <div className="mb-5 flex items-center justify-between rounded-xl bg-slate-950/60 border border-white/10 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 text-sky-400" />
              ) : (
                <Maximize2 className="w-4 h-4 text-sky-400" />
              )}
              <span className="text-sm font-medium">{strings.fullscreenLabel}</span>
            </div>
            <button
              type="button"
              onClick={toggleFullscreen}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                isFullscreen
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {isFullscreen ? strings.exitFullscreen : strings.enterFullscreen}
            </button>
          </div>
        )}

        {/* Level / Chapter Selector */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-300">{strings.chaptersLabel}</span>
            <span className="text-xs text-slate-400 tabular-nums">{highestUnlockedLevel}/15</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 15 }, (_, idx) => {
              const lvl = idx + 1;
              const unlocked = lvl <= highestUnlockedLevel;
              const isCurrent = lvl === currentLevel;
              const isDone = completedSet.has(lvl);
              const chapterIdx = Math.floor(idx / 3);
              const chapterName = CHAPTERS[chapterIdx]?.names[language] ?? '';

              return (
                <button
                  key={lvl}
                  type="button"
                  disabled={!unlocked}
                  title={chapterName}
                  onClick={() => {
                    onSelectLevel(lvl);
                    onClose();
                  }}
                  className={`relative h-11 rounded-xl font-display text-sm font-bold tabular-nums flex items-center justify-center transition-transform ${
                    unlocked ? 'cursor-pointer active:scale-95' : 'opacity-35 cursor-not-allowed'
                  } ${isCurrent ? 'ring-2 ring-white' : ''}`}
                  style={{
                    backgroundColor: isCurrent
                      ? theme.tileBg
                      : isDone
                      ? 'rgba(16, 185, 129, 0.25)'
                      : 'rgba(255, 255, 255, 0.08)',
                    border: isDone && !isCurrent ? '1px solid rgba(16, 185, 129, 0.5)' : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  {lvl}
                  {isDone && !isCurrent && (
                    <Check className="w-3 h-3 text-emerald-400 absolute top-1 right-1" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* PWA Install Option */}
        <div className="mb-5">
          <PWAInstallButton language={language} variant="row" accentColor={theme.tileBg} />
        </div>

        {/* Reset Progress */}
        <button
          type="button"
          onClick={handleResetClick}
          className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            confirmReset
              ? 'bg-rose-600 text-white'
              : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{confirmReset ? strings.resetConfirm : strings.resetProgress}</span>
        </button>
      </div>
    </div>
  );
};

interface LevelCompleteModalProps {
  isOpen: boolean;
  levelNumber: number;
  isFinalLevel: boolean;
  rewardCoins: number;
  language: LanguageCode;
  theme: LevelTheme;
  onNextLevel: () => void;
  onReplayFromStart: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  isOpen,
  levelNumber,
  isFinalLevel,
  rewardCoins,
  language,
  theme,
  onNextLevel,
  onReplayFromStart,
}) => {
  if (!isOpen) return null;
  const strings = UI_STRINGS[language];

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-5"
      role="dialog"
      aria-modal="true"
      aria-label={isFinalLevel ? strings.allLevelsCompleteTitle : strings.levelCompleteTitle}
    >
      <div className="w-full max-w-[340px] rounded-3xl bg-slate-900/95 border border-white/20 p-6 text-center shadow-2xl text-white animate-tile-pop">
        <div
          className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-lg"
          style={{
            backgroundColor: theme.tileBg,
            boxShadow: `0 6px 24px ${theme.tileBg}66`,
          }}
        >
          <Sparkles className="w-8 h-8 text-white" />
        </div>

        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 tabular-nums">
          {strings.levelLabel(levelNumber)}
        </p>
        <h2 className="font-display text-2xl font-extrabold mb-2">
          {isFinalLevel ? strings.allLevelsCompleteTitle : strings.levelCompleteTitle}
        </h2>

        {isFinalLevel && (
          <p className="text-sm text-slate-300 mb-4 leading-relaxed">{strings.allLevelsCompleteBody}</p>
        )}

        <div className="my-4 py-3 px-4 rounded-2xl bg-amber-400/10 border border-amber-400/25 inline-flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
            <circle cx="12" cy="12" r="6" fill="#FDE68A" opacity="0.5" />
          </svg>
          <span className="font-display font-bold text-amber-300 tabular-nums">
            {strings.levelCompleteReward(rewardCoins)}
          </span>
        </div>

        <button
          type="button"
          onClick={isFinalLevel ? onReplayFromStart : onNextLevel}
          className="mt-2 w-full py-3.5 px-6 rounded-2xl font-display text-base font-extrabold text-white shadow-lg transition-transform active:scale-95 cursor-pointer"
          style={{
            backgroundColor: theme.tileBg,
            boxShadow: `0 4px 0 ${theme.tileShadow}, 0 10px 24px rgba(0,0,0,0.35)`,
          }}
        >
          {isFinalLevel ? strings.replayFromStart : strings.nextLevel}
        </button>
      </div>
    </div>
  );
};
