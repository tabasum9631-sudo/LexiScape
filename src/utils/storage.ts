import { LanguageCode, LanguageProgress, PersistedGameState } from '../types/game';

const STORAGE_KEY = 'lexiscape_save_v1';
const INITIAL_COINS = 500;

function createEmptyLanguageProgress(): LanguageProgress {
  return {
    currentLevel: 1,
    highestUnlockedLevel: 1,
    solvedWords: [],
    revealedCells: [],
    bonusWords: [],
    completedLevels: [],
  };
}

export function createInitialGameState(): PersistedGameState {
  return {
    version: 1,
    language: 'en',
    coins: INITIAL_COINS,
    muted: false,
    progressByLanguage: {
      en: createEmptyLanguageProgress(),
      es: createEmptyLanguageProgress(),
      de: createEmptyLanguageProgress(),
      fr: createEmptyLanguageProgress(),
      pt: createEmptyLanguageProgress(),
    },
  };
}

export function loadGameState(): PersistedGameState {
  if (typeof window === 'undefined') return createInitialGameState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<PersistedGameState>;
    const base = createInitialGameState();

    const validLangs: LanguageCode[] = ['en', 'es', 'de', 'fr', 'pt'];
    const language: LanguageCode =
      parsed.language && validLangs.includes(parsed.language) ? parsed.language : 'en';

    const progressByLanguage = { ...base.progressByLanguage };
    for (const lang of validLangs) {
      const savedLang = parsed.progressByLanguage?.[lang];
      if (savedLang) {
        progressByLanguage[lang] = {
          currentLevel: Math.max(1, Math.min(15, Number(savedLang.currentLevel) || 1)),
          highestUnlockedLevel: Math.max(1, Math.min(15, Number(savedLang.highestUnlockedLevel) || 1)),
          solvedWords: Array.isArray(savedLang.solvedWords) ? savedLang.solvedWords : [],
          revealedCells: Array.isArray(savedLang.revealedCells) ? savedLang.revealedCells : [],
          bonusWords: Array.isArray(savedLang.bonusWords) ? savedLang.bonusWords : [],
          completedLevels: Array.isArray(savedLang.completedLevels) ? savedLang.completedLevels : [],
        };
      }
    }

    return {
      version: 1,
      language,
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? parsed.coins : INITIAL_COINS,
      muted: Boolean(parsed.muted),
      progressByLanguage,
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: PersistedGameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetLanguageProgressState(
  state: PersistedGameState,
  lang: LanguageCode
): PersistedGameState {
  return {
    ...state,
    progressByLanguage: {
      ...state.progressByLanguage,
      [lang]: createEmptyLanguageProgress(),
    },
  };
}
