import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, Rocket, Settings, Shuffle, Star, Volume2, VolumeX } from 'lucide-react';
import { CrosswordGrid } from './components/CrosswordGrid';
import { LetterWheel } from './components/LetterWheel';
import { BonusWordsModal, LevelCompleteModal, SettingsModal } from './components/Modals';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TitleScreen } from './components/TitleScreen';
import { getDictionaryForLanguage } from './data/dictionaries';
import { LEVELS_BY_LANGUAGE } from './data/levels';
import { CHAPTERS, LANGUAGE_LABELS, LEVEL_THEMES, UI_STRINGS } from './data/localization';
import { GameScreen, LanguageCode, PersistedGameState } from './types/game';
import { buildCrosswordLayout, canFormWord, normalizeWord } from './utils/crosswordBuilder';
import { soundEngine } from './utils/sound';
import { loadGameState, resetLanguageProgressState, saveGameState } from './utils/storage';

const SINGLE_HINT_COST = 25;
const ROCKET_HINT_COST = 300;
const BONUS_WORD_REWARD = 5;
const LEVEL_COMPLETE_BONUS = 50;

interface BannerState {
  id: number;
  text: string;
  withSparkles: boolean;
}

interface FlyingWordState {
  id: number;
  word: string;
  target: 'bonus' | 'grid';
}

export default function App() {
  const [gameState, setGameState] = useState<PersistedGameState>(() => loadGameState());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');

  // Wheel & typing state
  const [wheelLetters, setWheelLetters] = useState<string[]>([]);
  const [swipingWord, setSwipingWord] = useState('');
  const [typedWord, setTypedWord] = useState('');

  // Visual feedback state
  const [feedbackPill, setFeedbackPill] = useState<{ text: string; kind: 'invalid' | 'already' | 'bonus' | 'info' } | null>(null);
  const [shakePill, setShakePill] = useState(false);
  const [pulsingWord, setPulsingWord] = useState<string | null>(null);
  const [recentlySolvedWord, setRecentlySolvedWord] = useState<string | null>(null);
  const [recentlyHintedCells, setRecentlyHintedCells] = useState<string[]>([]);
  const [banner, setBanner] = useState<BannerState | null>(null);
  const [flyingWord, setFlyingWord] = useState<FlyingWordState | null>(null);
  const [rocketAnimating, setRocketAnimating] = useState(false);
  const [bgLoadError, setBgLoadError] = useState(false);

  // Modals
  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [levelCompleteOpen, setLevelCompleteOpen] = useState(false);

  const timersRef = useRef<number[]>([]);
  const registerTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Persist state & sync sound mute
  useEffect(() => {
    saveGameState(gameState);
    soundEngine.setMuted(gameState.muted);
  }, [gameState]);

  const lang = gameState.language;
  const strings = UI_STRINGS[lang];
  const langProgress = gameState.progressByLanguage[lang];
  const currentLevelNum = langProgress.currentLevel;

  const levelDef = useMemo(() => {
    const list = LEVELS_BY_LANGUAGE[lang];
    return list.find((l) => l.levelNumber === currentLevelNum) ?? list[0];
  }, [lang, currentLevelNum]);

  const chapter = useMemo(() => {
    return CHAPTERS.find((c) => c.id === levelDef.chapterId) ?? CHAPTERS[0];
  }, [levelDef.chapterId]);

  const theme = useMemo(() => {
    return LEVEL_THEMES[(levelDef.levelNumber - 1) % LEVEL_THEMES.length];
  }, [levelDef.levelNumber]);

  const crossword = useMemo(() => {
    return buildCrosswordLayout(levelDef.words);
  }, [levelDef]);

  const dictionary = useMemo(() => {
    return getDictionaryForLanguage(lang);
  }, [lang]);

  // Reset bg load error when chapter changes
  useEffect(() => {
    setBgLoadError(false);
  }, [chapter.image]);

  // Initialize scrambled wheel letters whenever level or language changes
  useEffect(() => {
    const copy = [...levelDef.letters];
    // Deterministic-yet-scrambled initial order so answer isn't immediately spelled clockwise
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (i * 7 + levelDef.levelNumber * 3) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setWheelLetters(copy);
    setSwipingWord('');
    setTypedWord('');
    setFeedbackPill(null);
    setRecentlySolvedWord(null);
    setRecentlyHintedCells([]);
    setPulsingWord(null);
  }, [levelDef]);

  // Trigger celebratory level complete modal if all words in current level are solved
  const isLevelSolved = langProgress.solvedWords.length >= levelDef.words.length;
  useEffect(() => {
    if (screen === 'PLAYING' && isLevelSolved && !levelCompleteOpen) {
      const id = registerTimeout(() => {
        soundEngine.playLevelWin();
        setLevelCompleteOpen(true);
      }, 520);
      return () => window.clearTimeout(id);
    }
  }, [screen, isLevelSolved, levelCompleteOpen, registerTimeout]);

  const showPraiseBanner = useCallback(
    (text: string, withSparkles = true) => {
      const id = Date.now();
      setBanner({ id, text, withSparkles });
      registerTimeout(() => {
        setBanner((prev) => (prev?.id === id ? null : prev));
      }, 1350);
    },
    [registerTimeout]
  );

  const showTempFeedback = useCallback(
    (text: string, kind: 'invalid' | 'already' | 'bonus' | 'info', shake = false) => {
      setFeedbackPill({ text, kind });
      if (shake) {
        setShakePill(true);
        registerTimeout(() => setShakePill(false), 340);
      }
      registerTimeout(() => {
        setFeedbackPill((prev) => (prev?.text === text && prev?.kind === kind ? null : prev));
      }, 850);
    },
    [registerTimeout]
  );

  // Check if any unsolved grid words now have all their cells revealed via hints
  const getAutoCompletedWords = useCallback(
    (solved: string[], revealed: string[]): string[] => {
      const revealedSet = new Set(revealed);
      const solvedSet = new Set(solved);
      const newlyCompleted: string[] = [];

      for (const placement of crossword.placements) {
        if (solvedSet.has(placement.word)) continue;
        const dr = placement.dir === 'V' ? 1 : 0;
        const dc = placement.dir === 'H' ? 1 : 0;
        let allRevealed = true;
        for (let i = 0; i < placement.word.length; i++) {
          const cellKey = `${placement.row + dr * i},${placement.col + dc * i}`;
          if (!revealedSet.has(cellKey)) {
            allRevealed = false;
            break;
          }
        }
        if (allRevealed) {
          newlyCompleted.push(placement.word);
        }
      }
      return newlyCompleted;
    },
    [crossword.placements]
  );

  const handleShuffle = useCallback(() => {
    soundEngine.playShuffle();
    setWheelLetters((prev) => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      // Ensure order actually changed if possible
      if (arr.join('') === prev.join('') && arr.length > 1) {
        [arr[0], arr[1]] = [arr[1], arr[0]];
      }
      return arr;
    });
  }, []);

  const handleWordSubmit = useCallback(
    (rawInput: string) => {
      const candidate = normalizeWord(rawInput);
      if (candidate.length < 2) return;

      const isGridWord = levelDef.words.includes(candidate);

      if (isGridWord) {
        if (langProgress.solvedWords.includes(candidate)) {
          soundEngine.playAlreadyFound();
          setPulsingWord(candidate);
          showTempFeedback(candidate, 'already', false);
          registerTimeout(() => setPulsingWord(null), 400);
          return;
        }

        // Valid new grid word!
        soundEngine.playWordValid();
        setRecentlySolvedWord(candidate);
        setFlyingWord({ id: Date.now(), word: candidate, target: 'grid' });
        registerTimeout(() => setFlyingWord(null), 440);

        const praiseIdx = (langProgress.solvedWords.length + candidate.length) % strings.praises.length;
        const nextSolvedCount = langProgress.solvedWords.length + 1;
        if (nextSolvedCount === levelDef.words.length) {
          showPraiseBanner(strings.praises[2], true);
        } else if (candidate.length >= 5 || nextSolvedCount % 2 === 0) {
          showPraiseBanner(strings.praises[praiseIdx], true);
        }

        setGameState((prev) => {
          const lp = prev.progressByLanguage[prev.language];
          if (lp.solvedWords.includes(candidate)) return prev;
          const updatedSolved = [...lp.solvedWords, candidate];
          const allDone = updatedSolved.length >= levelDef.words.length;
          const completedSet = new Set(lp.completedLevels);
          let bonusCoins = 0;

          if (allDone && !completedSet.has(levelDef.levelNumber)) {
            completedSet.add(levelDef.levelNumber);
            bonusCoins = LEVEL_COMPLETE_BONUS;
          }

          const nextHighest = allDone
            ? Math.min(15, Math.max(lp.highestUnlockedLevel, levelDef.levelNumber + 1))
            : lp.highestUnlockedLevel;

          return {
            ...prev,
            coins: prev.coins + bonusCoins,
            progressByLanguage: {
              ...prev.progressByLanguage,
              [prev.language]: {
                ...lp,
                solvedWords: updatedSolved,
                highestUnlockedLevel: nextHighest,
                completedLevels: Array.from(completedSet),
              },
            },
          };
        });
        return;
      }

      // Check Bonus Word
      const isValidDictWord = candidate.length >= 3 && dictionary.has(candidate) && canFormWord(candidate, levelDef.letters);
      if (isValidDictWord) {
        if (langProgress.bonusWords.includes(candidate)) {
          soundEngine.playAlreadyFound();
          showTempFeedback(strings.alreadyFound, 'already', false);
          return;
        }

        soundEngine.playBonusWord();
        setFlyingWord({ id: Date.now(), word: candidate, target: 'bonus' });
        registerTimeout(() => setFlyingWord(null), 440);
        showTempFeedback(`${candidate} · ${strings.bonusWordFeedback}`, 'bonus', false);

        setGameState((prev) => {
          const lp = prev.progressByLanguage[prev.language];
          if (lp.bonusWords.includes(candidate)) return prev;
          return {
            ...prev,
            coins: prev.coins + BONUS_WORD_REWARD,
            progressByLanguage: {
              ...prev.progressByLanguage,
              [prev.language]: {
                ...lp,
                bonusWords: [candidate, ...lp.bonusWords],
              },
            },
          };
        });
        return;
      }

      // Invalid word
      soundEngine.playInvalid();
      showTempFeedback(candidate, 'invalid', true);
    },
    [
      dictionary,
      langProgress.bonusWords,
      langProgress.solvedWords,
      levelDef,
      registerTimeout,
      showPraiseBanner,
      showTempFeedback,
      strings.alreadyFound,
      strings.bonusWordFeedback,
      strings.praises,
    ]
  );

  // Collect all unrevealed grid cell keys
  const getUnrevealedCellKeys = useCallback((): string[] => {
    const solvedSet = new Set(langProgress.solvedWords);
    const revealedSet = new Set(langProgress.revealedCells);
    const unrevealed: string[] = [];

    for (const [cellKey, cell] of crossword.cells.entries()) {
      const solved = cell.words.some((w) => solvedSet.has(w));
      if (!solved && !revealedSet.has(cellKey)) {
        unrevealed.push(cellKey);
      }
    }
    return unrevealed;
  }, [crossword.cells, langProgress.revealedCells, langProgress.solvedWords]);

  const handleSingleHint = useCallback(() => {
    const unrevealed = getUnrevealedCellKeys();
    if (unrevealed.length === 0) {
      soundEngine.playAlreadyFound();
      showTempFeedback(strings.noTilesLeft, 'info', false);
      return;
    }
    if (gameState.coins < SINGLE_HINT_COST) {
      soundEngine.playInvalid();
      showTempFeedback(strings.notEnoughCoins, 'invalid', true);
      return;
    }

    const picked = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    soundEngine.playHint();
    setRecentlyHintedCells([picked]);
    registerTimeout(() => setRecentlyHintedCells([]), 900);

    setGameState((prev) => {
      if (prev.coins < SINGLE_HINT_COST) return prev;
      const lp = prev.progressByLanguage[prev.language];
      const nextRevealed = [...lp.revealedCells, picked];
      const autoWords = getAutoCompletedWords(lp.solvedWords, nextRevealed);
      const nextSolved = [...lp.solvedWords, ...autoWords];

      const allDone = nextSolved.length >= levelDef.words.length;
      const completedSet = new Set(lp.completedLevels);
      let bonusCoins = 0;
      if (allDone && !completedSet.has(levelDef.levelNumber)) {
        completedSet.add(levelDef.levelNumber);
        bonusCoins = LEVEL_COMPLETE_BONUS;
      }
      const nextHighest = allDone
        ? Math.min(15, Math.max(lp.highestUnlockedLevel, levelDef.levelNumber + 1))
        : lp.highestUnlockedLevel;

      return {
        ...prev,
        coins: prev.coins - SINGLE_HINT_COST + bonusCoins,
        progressByLanguage: {
          ...prev.progressByLanguage,
          [prev.language]: {
            ...lp,
            revealedCells: nextRevealed,
            solvedWords: nextSolved,
            highestUnlockedLevel: nextHighest,
            completedLevels: Array.from(completedSet),
          },
        },
      };
    });
  }, [
    gameState.coins,
    getAutoCompletedWords,
    getUnrevealedCellKeys,
    levelDef.levelNumber,
    levelDef.words.length,
    registerTimeout,
    showTempFeedback,
    strings.noTilesLeft,
    strings.notEnoughCoins,
  ]);

  const handleRocketHint = useCallback(() => {
    const unrevealed = getUnrevealedCellKeys();
    if (unrevealed.length === 0) {
      soundEngine.playAlreadyFound();
      showTempFeedback(strings.noTilesLeft, 'info', false);
      return;
    }
    if (gameState.coins < ROCKET_HINT_COST) {
      soundEngine.playInvalid();
      showTempFeedback(strings.notEnoughCoins, 'invalid', true);
      return;
    }

    // Pick up to 5 random unrevealed cells
    const shuffled = [...unrevealed].sort(() => Math.random() - 0.5);
    const count = Math.min(5, Math.max(2, Math.ceil(unrevealed.length * 0.45)), shuffled.length);
    const picked = shuffled.slice(0, count);

    soundEngine.playRocket();
    setRocketAnimating(true);
    registerTimeout(() => setRocketAnimating(false), 700);

    registerTimeout(() => {
      setRecentlyHintedCells(picked);
      registerTimeout(() => setRecentlyHintedCells([]), 1000);

      setGameState((prev) => {
        if (prev.coins < ROCKET_HINT_COST) return prev;
        const lp = prev.progressByLanguage[prev.language];
        const nextRevealed = Array.from(new Set([...lp.revealedCells, ...picked]));
        const autoWords = getAutoCompletedWords(lp.solvedWords, nextRevealed);
        const nextSolved = [...lp.solvedWords, ...autoWords];

        const allDone = nextSolved.length >= levelDef.words.length;
        const completedSet = new Set(lp.completedLevels);
        let bonusCoins = 0;
        if (allDone && !completedSet.has(levelDef.levelNumber)) {
          completedSet.add(levelDef.levelNumber);
          bonusCoins = LEVEL_COMPLETE_BONUS;
        }
        const nextHighest = allDone
          ? Math.min(15, Math.max(lp.highestUnlockedLevel, levelDef.levelNumber + 1))
          : lp.highestUnlockedLevel;

        return {
          ...prev,
          coins: prev.coins - ROCKET_HINT_COST + bonusCoins,
          progressByLanguage: {
            ...prev.progressByLanguage,
            [prev.language]: {
              ...lp,
              revealedCells: nextRevealed,
              solvedWords: nextSolved,
              highestUnlockedLevel: nextHighest,
              completedLevels: Array.from(completedSet),
            },
          },
        };
      });
    }, 240);
  }, [
    gameState.coins,
    getAutoCompletedWords,
    getUnrevealedCellKeys,
    levelDef.levelNumber,
    levelDef.words.length,
    registerTimeout,
    showTempFeedback,
    strings.noTilesLeft,
    strings.notEnoughCoins,
  ]);

  const switchToLevel = useCallback((targetLevel: number) => {
    setLevelCompleteOpen(false);
    setGameState((prev) => {
      const lp = prev.progressByLanguage[prev.language];
      const wasCompleted = lp.completedLevels.includes(targetLevel);
      return {
        ...prev,
        progressByLanguage: {
          ...prev.progressByLanguage,
          [prev.language]: {
            ...lp,
            currentLevel: targetLevel,
            solvedWords: wasCompleted ? [...(LEVELS_BY_LANGUAGE[prev.language][targetLevel - 1]?.words ?? [])] : [],
            revealedCells: [],
            bonusWords: [],
          },
        },
      };
    });
  }, []);

  const handleNextLevel = useCallback(() => {
    const nextNum = Math.min(15, currentLevelNum + 1);
    setLevelCompleteOpen(false);
    setGameState((prev) => {
      const lp = prev.progressByLanguage[prev.language];
      return {
        ...prev,
        progressByLanguage: {
          ...prev.progressByLanguage,
          [prev.language]: {
            ...lp,
            currentLevel: nextNum,
            highestUnlockedLevel: Math.max(lp.highestUnlockedLevel, nextNum),
            solvedWords: [],
            revealedCells: [],
            bonusWords: [],
          },
        },
      };
    });
  }, [currentLevelNum]);

  const handleReplayFromStart = useCallback(() => {
    setLevelCompleteOpen(false);
    setGameState((prev) => ({
      ...prev,
      progressByLanguage: {
        ...prev.progressByLanguage,
        [prev.language]: {
          ...prev.progressByLanguage[prev.language],
          currentLevel: 1,
          solvedWords: [],
          revealedCells: [],
          bonusWords: [],
        },
      },
    }));
  }, []);

  const handleSelectLanguage = useCallback((newLang: LanguageCode) => {
    setLevelCompleteOpen(false);
    setGameState((prev) => ({
      ...prev,
      language: newLang,
    }));
  }, []);

  const handleToggleMute = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      muted: !prev.muted,
    }));
  }, []);

  const handleResetLanguage = useCallback(() => {
    setLevelCompleteOpen(false);
    setGameState((prev) => resetLanguageProgressState(prev, prev.language));
  }, []);

  // Keyboard support for desktop convenience
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (screen === 'TITLE_MENU') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setScreen('PLAYING');
        }
        return;
      }

      if (bonusModalOpen || settingsModalOpen || levelCompleteOpen) {
        if (e.key === 'Escape') {
          setBonusModalOpen(false);
          setSettingsModalOpen(false);
        } else if (e.key === 'Enter' && levelCompleteOpen) {
          if (currentLevelNum >= 15) handleReplayFromStart();
          else handleNextLevel();
        }
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        handleShuffle();
      } else if (e.key.toLowerCase() === 'm') {
        handleToggleMute();
      } else if (e.key === 'Backspace') {
        setTypedWord((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        if (typedWord.length >= 2) {
          const wordToSubmit = typedWord;
          setTypedWord('');
          handleWordSubmit(wordToSubmit);
        }
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        const letter = e.key.toUpperCase();
        setTypedWord((prev) => {
          const next = prev + letter;
          return canFormWord(next, levelDef.letters) ? next : prev;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    bonusModalOpen,
    currentLevelNum,
    handleNextLevel,
    handleReplayFromStart,
    handleShuffle,
    handleToggleMute,
    handleWordSubmit,
    levelCompleteOpen,
    levelDef.letters,
    screen,
    settingsModalOpen,
    typedWord,
  ]);

  const activePreviewText = swipingWord || typedWord || feedbackPill?.text || '';
  const isInvalidPill = Boolean(!swipingWord && !typedWord && feedbackPill?.kind === 'invalid');
  const isBonusPill = Boolean(!swipingWord && !typedWord && feedbackPill?.kind === 'bonus');
  const isAlreadyPill = Boolean(!swipingWord && !typedWord && feedbackPill?.kind === 'already');

  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 flex items-center justify-center md:p-4 overflow-hidden select-none">
      {/* Desktop ambient blurred backdrop behind portrait mobile shell */}
      <div
        className="hidden md:block fixed inset-0 bg-cover bg-center opacity-25 blur-3xl scale-110 pointer-events-none"
        style={{
          backgroundImage: bgLoadError ? chapter.fallbackGradient : `url(${chapter.image})`,
        }}
        aria-hidden="true"
      />

      {/* Strictly Portrait Mobile Game Stage */}
      <main className="relative w-full max-w-[440px] h-[100dvh] md:h-[min(94dvh,860px)] md:rounded-[28px] md:border md:border-white/15 md:shadow-[0_28px_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col bg-slate-900">
        {/* Scenic Background Image + Zero-Broken-Image CSS Fallback */}
        <div
          className="absolute inset-0 z-0"
          style={{ background: chapter.fallbackGradient }}
          aria-hidden="true"
        >
          {!bgLoadError && (
            <img
              src={chapter.image}
              alt={chapter.names[lang]}
              referrerPolicy="no-referrer"
              onError={() => setBgLoadError(true)}
              className={`w-full h-full object-cover ${screen === 'TITLE_MENU' ? 'animate-slow-pan' : ''}`}
            />
          )}
          {/* Measured dark overlay & vignette so tiles and wheel pop */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(15, 23, 42, 0.18) 0%, rgba(15, 23, 42, 0.56) 72%, rgba(2, 6, 23, 0.82) 100%)',
            }}
          />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-slate-950/65 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-slate-950/75 to-transparent" />
        </div>

        {/* Offline Connectivity Notification */}
        <OfflineIndicator language={lang} />

        {screen === 'TITLE_MENU' ? (
          <TitleScreen
            language={lang}
            currentLevel={currentLevelNum}
            coins={gameState.coins}
            chapterId={levelDef.chapterId}
            theme={theme}
            onStart={() => setScreen('PLAYING')}
            onSelectLanguage={handleSelectLanguage}
          />
        ) : (
          <div className="relative z-10 flex flex-col h-full justify-between">
            {/* Minimalist Top Bar */}
            <header className="flex items-center justify-between px-4 pt-3.5 pb-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(true)}
                  className="w-11 h-11 rounded-full bg-slate-950/50 hover:bg-slate-950/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white transition-transform active:scale-95 cursor-pointer"
                  aria-label={strings.settingsTitle}
                >
                  <Settings className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="w-11 h-11 rounded-full bg-slate-950/50 hover:bg-slate-950/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white transition-transform active:scale-95 cursor-pointer"
                  aria-label={gameState.muted ? strings.soundOff : strings.soundOn}
                >
                  {gameState.muted ? <VolumeX className="w-5 h-5 text-white/70" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <PWAInstallButton language={lang} variant="icon" accentColor={theme.tileBg} />
              </div>

              <div className="text-center px-2 min-w-0">
                <div className="font-display text-base font-extrabold tracking-tight text-white drop-shadow tabular-nums leading-tight">
                  {strings.levelLabel(levelDef.levelNumber)}
                </div>
                <div className="text-[11px] font-medium text-white/80 truncate max-w-[160px] drop-shadow">
                  {chapter.names[lang]} · {LANGUAGE_LABELS[lang].code}
                </div>
              </div>

              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/55 backdrop-blur-md border border-white/15 shadow-md"
                aria-label={`${strings.coinsLabel}: ${gameState.coins}`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
                  <circle cx="12" cy="12" r="5" fill="#FEF3C7" opacity="0.55" />
                </svg>
                <span className="font-display text-sm font-extrabold text-amber-300 tabular-nums">
                  {gameState.coins}
                </span>
              </div>
            </header>

            {/* Top Half: Intersecting Crossword Grid */}
            <section className="flex-1 min-h-0 flex items-center justify-center relative">
              <CrosswordGrid
                crossword={crossword}
                solvedWords={langProgress.solvedWords}
                revealedCells={langProgress.revealedCells}
                theme={theme}
                pulsingWord={pulsingWord}
                recentlySolvedWord={recentlySolvedWord}
                recentlyHintedCells={recentlyHintedCells}
              />

              {/* Rocket Launch Overlay Animation */}
              {rocketAnimating && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-30">
                  <div
                    className="animate-rocket flex items-center justify-center w-14 h-14 rounded-full bg-amber-400/25 shadow-[0_0_28px_rgba(251,191,36,0.85)]"
                    style={
                      {
                        '--rx0': '120px',
                        '--ry0': '140px',
                        '--rx1': '-20px',
                        '--ry1': '-110px',
                      } as React.CSSProperties
                    }
                  >
                    <Rocket className="w-8 h-8 text-amber-300 drop-shadow-[0_2px_10px_rgba(251,191,36,0.9)]" />
                  </div>
                </div>
              )}

              {/* Celebratory Praise Banner with Sparkles */}
              {banner && (
                <div className="absolute inset-x-0 bottom-2 flex justify-center pointer-events-none z-30">
                  <div className="relative animate-banner-pop">
                    <div
                      className="px-5 py-1.5 rounded-full font-display text-base font-extrabold tracking-wider text-white shadow-xl border border-white/40"
                      style={{
                        backgroundColor: theme.tileBg,
                        boxShadow: `0 6px 24px ${theme.tileBg}99`,
                      }}
                    >
                      {banner.text}
                    </div>
                    {banner.withSparkles && (
                      <>
                        {[
                          { tx: '-58px', ty: '-36px', delay: '0ms' },
                          { tx: '58px', ty: '-36px', delay: '40ms' },
                          { tx: '-42px', ty: '28px', delay: '70ms' },
                          { tx: '44px', ty: '26px', delay: '20ms' },
                          { tx: '0px', ty: '-48px', delay: '60ms' },
                        ].map((sp, i) => (
                          <svg
                            key={i}
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="#FDE047"
                            className="absolute left-1/2 top-1/2 -ml-2 -mt-2 animate-sparkle"
                            style={
                              {
                                '--tx': sp.tx,
                                '--ty': sp.ty,
                                animationDelay: sp.delay,
                              } as React.CSSProperties
                            }
                            aria-hidden="true"
                          >
                            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
                          </svg>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* Middle Section: Active Word Preview Pill */}
            <div className="h-12 flex items-center justify-center px-4 shrink-0 relative">
              {activePreviewText ? (
                <div
                  className={`px-5 py-1.5 rounded-full font-display text-lg font-extrabold tracking-[0.14em] uppercase text-white shadow-lg border border-white/25 transition-transform duration-150 ${
                    shakePill ? 'animate-shake' : ''
                  }`}
                  style={{
                    backgroundColor: isInvalidPill
                      ? '#E11D48'
                      : isBonusPill
                      ? '#D97706'
                      : isAlreadyPill
                      ? 'rgba(30, 41, 59, 0.85)'
                      : theme.pillBg,
                    boxShadow: '0 6px 18px rgba(0, 0, 0, 0.35)',
                  }}
                >
                  {activePreviewText}
                </div>
              ) : (
                <span className="text-xs font-medium text-white/65 tracking-wide tabular-nums">
                  {strings.wordsFoundCount(langProgress.solvedWords.length, levelDef.words.length)}
                </span>
              )}

              {/* Flying Word Animation toward Grid or Bonus Star */}
              {flyingWord && (
                <div
                  key={flyingWord.id}
                  className="absolute pointer-events-none px-4 py-1 rounded-full font-display text-sm font-extrabold tracking-widest text-white shadow-lg animate-fly"
                  style={
                    {
                      backgroundColor: flyingWord.target === 'bonus' ? '#F59E0B' : theme.tileBg,
                      '--dx': flyingWord.target === 'bonus' ? '-138px' : '0px',
                      '--dy': flyingWord.target === 'bonus' ? '155px' : '-140px',
                    } as React.CSSProperties
                  }
                >
                  {flyingWord.word}
                </div>
              )}
            </div>

            {/* Bottom Half: Circular Letter Wheel & 4 Flanking Power-Ups */}
            <section className="relative px-4 pb-6 pt-2 flex items-center justify-center shrink-0">
              <div className="relative w-full max-w-[380px] h-[238px] flex items-center justify-center">
                {/* Left Top: Shuffle */}
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="absolute left-1 top-3 w-12 h-12 rounded-full bg-slate-950/60 hover:bg-slate-950/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-lg transition-transform active:scale-90 cursor-pointer"
                  aria-label={strings.shuffle}
                  title={strings.shuffle}
                >
                  <Shuffle className="w-5 h-5" />
                </button>

                {/* Left Bottom: Bonus Words Star */}
                <button
                  type="button"
                  onClick={() => setBonusModalOpen(true)}
                  className="absolute left-1 bottom-3 w-12 h-12 rounded-full bg-slate-950/60 hover:bg-slate-950/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-amber-300 shadow-lg transition-transform active:scale-90 cursor-pointer"
                  aria-label={strings.bonusWordsBtn}
                  title={strings.bonusWordsBtn}
                >
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  {langProgress.bonusWords.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-amber-400 text-slate-950 font-display text-[11px] font-extrabold flex items-center justify-center tabular-nums shadow">
                      {langProgress.bonusWords.length}
                    </span>
                  )}
                </button>

                {/* Center Circular Letter Wheel */}
                <LetterWheel
                  letters={wheelLetters}
                  theme={theme}
                  disabled={isLevelSolved || bonusModalOpen || settingsModalOpen}
                  onWordPreviewChange={setSwipingWord}
                  onWordSubmit={handleWordSubmit}
                />

                {/* Right Top: Single Letter Lightbulb Hint (25 coins) */}
                <button
                  type="button"
                  onClick={handleSingleHint}
                  className="absolute right-1 top-3 w-12 h-12 rounded-full bg-slate-950/60 hover:bg-slate-950/80 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center text-white shadow-lg transition-transform active:scale-90 cursor-pointer"
                  aria-label={strings.hintSingle}
                  title={strings.hintSingle}
                >
                  <Lightbulb className="w-5 h-5 text-amber-300" />
                  <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-display font-extrabold text-amber-300 leading-none tabular-nums">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" fill="#FBBF24" />
                    </svg>
                    {SINGLE_HINT_COST}
                  </span>
                </button>

                {/* Right Bottom: Rocket Multi-Letter Hint (300 coins) */}
                <button
                  type="button"
                  onClick={handleRocketHint}
                  className="absolute right-1 bottom-3 w-12 h-12 rounded-full bg-slate-950/60 hover:bg-slate-950/80 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center text-white shadow-lg transition-transform active:scale-90 cursor-pointer"
                  aria-label={strings.hintRocket}
                  title={strings.hintRocket}
                >
                  <Rocket className="w-5 h-5 text-sky-300" />
                  <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-display font-extrabold text-amber-300 leading-none tabular-nums">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" fill="#FBBF24" />
                    </svg>
                    {ROCKET_HINT_COST}
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Modals */}
        <BonusWordsModal
          isOpen={bonusModalOpen}
          onClose={() => setBonusModalOpen(false)}
          bonusWords={langProgress.bonusWords}
          language={lang}
          theme={theme}
        />

        <SettingsModal
          isOpen={settingsModalOpen}
          onClose={() => setSettingsModalOpen(false)}
          language={lang}
          onSelectLanguage={handleSelectLanguage}
          muted={gameState.muted}
          onToggleMute={handleToggleMute}
          currentLevel={currentLevelNum}
          highestUnlockedLevel={langProgress.highestUnlockedLevel}
          completedLevels={langProgress.completedLevels}
          onSelectLevel={switchToLevel}
          onResetLanguage={handleResetLanguage}
          theme={theme}
        />

        <LevelCompleteModal
          isOpen={levelCompleteOpen}
          levelNumber={currentLevelNum}
          isFinalLevel={currentLevelNum >= 15}
          rewardCoins={LEVEL_COMPLETE_BONUS}
          language={lang}
          theme={theme}
          onNextLevel={handleNextLevel}
          onReplayFromStart={handleReplayFromStart}
        />
      </main>
    </div>
  );
}
