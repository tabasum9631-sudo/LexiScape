export type LanguageCode = 'en' | 'es' | 'de' | 'fr' | 'pt';

export type GameScreen = 'TITLE_MENU' | 'PLAYING';

export type WordDirection = 'H' | 'V';

export interface WordPlacement {
  word: string;
  row: number;
  col: number;
  dir: WordDirection;
}

export interface GridCell {
  row: number;
  col: number;
  letter: string;
  words: string[];
}

export interface LevelTheme {
  name: string;
  tileBg: string;
  tileBorder: string;
  tileShadow: string;
  wheelAccent: string;
  lineColor: string;
  pillBg: string;
}

export interface ChapterInfo {
  id: number;
  image: string;
  fallbackGradient: string;
  names: Record<LanguageCode, string>;
}

export interface LevelDefinition {
  levelNumber: number;
  chapterId: number;
  letters: string[];
  words: string[];
  placements?: WordPlacement[];
}

export interface SolvedWordAnimation {
  word: string;
  timestamp: number;
}

export interface LanguageProgress {
  currentLevel: number; // 1-indexed
  highestUnlockedLevel: number;
  solvedWords: string[];
  revealedCells: string[]; // "row,col"
  bonusWords: string[];
  completedLevels: number[];
}

export interface PersistedGameState {
  version: number;
  language: LanguageCode;
  coins: number;
  muted: boolean;
  progressByLanguage: Record<LanguageCode, LanguageProgress>;
}
