import React, { useMemo } from 'react';
import { LevelTheme } from '../types/game';
import { BuiltCrossword } from '../utils/crosswordBuilder';

interface CrosswordGridProps {
  crossword: BuiltCrossword;
  solvedWords: string[];
  revealedCells: string[];
  theme: LevelTheme;
  pulsingWord: string | null;
  recentlySolvedWord: string | null;
  recentlyHintedCells: string[];
}

export const CrosswordGrid: React.FC<CrosswordGridProps> = ({
  crossword,
  solvedWords,
  revealedCells,
  theme,
  pulsingWord,
  recentlySolvedWord,
  recentlyHintedCells,
}) => {
  const solvedSet = useMemo(() => new Set(solvedWords), [solvedWords]);
  const revealedSet = useMemo(() => new Set(revealedCells), [revealedCells]);
  const hintedSet = useMemo(() => new Set(recentlyHintedCells), [recentlyHintedCells]);

  // Compute responsive tile size so up to 10x9 grids fit comfortably inside portrait upper half
  const tileSize = useMemo(() => {
    const maxDim = Math.max(crossword.rows, crossword.cols);
    if (maxDim <= 5) return 50;
    if (maxDim <= 6) return 44;
    if (maxDim <= 7) return 39;
    if (maxDim <= 8) return 34;
    return 30;
  }, [crossword.rows, crossword.cols]);

  const gap = tileSize >= 44 ? 6 : tileSize >= 36 ? 5 : 4;
  const fontSize = Math.round(tileSize * 0.54);

  const placementOrderMap = useMemo(() => {
    const map = new Map<string, number>();
    if (!recentlySolvedWord) return map;
    const placement = crossword.placements.find((p) => p.word === recentlySolvedWord);
    if (!placement) return map;
    const dr = placement.dir === 'V' ? 1 : 0;
    const dc = placement.dir === 'H' ? 1 : 0;
    for (let i = 0; i < placement.word.length; i++) {
      map.set(`${placement.row + dr * i},${placement.col + dc * i}`, i);
    }
    return map;
  }, [crossword.placements, recentlySolvedWord]);

  const gridCells = useMemo(() => {
    const items: Array<{
      r: number;
      c: number;
      key: string;
      letter: string;
      words: string[];
    }> = [];

    for (const [k, cell] of crossword.cells.entries()) {
      items.push({
        r: cell.row,
        c: cell.col,
        key: k,
        letter: cell.letter,
        words: cell.words,
      });
    }
    return items;
  }, [crossword]);

  const totalWidth = crossword.cols * tileSize + (crossword.cols - 1) * gap;
  const totalHeight = crossword.rows * tileSize + (crossword.rows - 1) * gap;

  return (
    <div className="w-full h-full flex items-center justify-center px-3 py-1 select-none">
      <div
        className="relative transition-transform duration-200"
        style={{
          width: `${totalWidth}px`,
          height: `${totalHeight}px`,
        }}
        role="grid"
        aria-label="Crossword puzzle grid"
      >
        {gridCells.map((cell) => {
          const isSolved = cell.words.some((w) => solvedSet.has(w));
          const isRevealed = isSolved || revealedSet.has(cell.key);
          const isPulsing = pulsingWord !== null && cell.words.includes(pulsingWord);
          const isHintFlash = hintedSet.has(cell.key);
          const animIndex = placementOrderMap.get(cell.key);
          const isAnimatingSolve = animIndex !== undefined;

          const top = cell.r * (tileSize + gap);
          const left = cell.c * (tileSize + gap);

          return (
            <div
              key={cell.key}
              role="gridcell"
              aria-label={isRevealed ? cell.letter : 'Empty letter tile'}
              className={`absolute flex items-center justify-center font-display font-extrabold uppercase tracking-tight transition-transform duration-150 ${
                isPulsing ? 'animate-tile-pulse' : ''
              } ${isAnimatingSolve ? 'animate-tile-pop' : ''}`}
              style={{
                top: `${top}px`,
                left: `${left}px`,
                width: `${tileSize}px`,
                height: `${tileSize}px`,
                fontSize: `${fontSize}px`,
                borderRadius: `${Math.max(7, Math.round(tileSize * 0.22))}px`,
                animationDelay: isAnimatingSolve ? `${animIndex * 38}ms` : undefined,
                backgroundColor: isSolved
                  ? theme.tileBg
                  : isRevealed
                  ? 'rgba(255, 255, 255, 0.96)'
                  : 'rgba(255, 255, 255, 0.85)',
                color: isSolved ? '#FFFFFF' : isRevealed ? theme.tileShadow : 'transparent',
                boxShadow: isSolved
                  ? `0 3px 0 ${theme.tileShadow}, 0 6px 14px rgba(0,0,0,0.28)`
                  : isHintFlash
                  ? `0 0 0 3px #FBBF24, 0 4px 12px rgba(251, 191, 36, 0.55)`
                  : '0 3px 0 rgba(15, 23, 42, 0.18), 0 5px 12px rgba(0, 0, 0, 0.22)',
                border: isSolved
                  ? `1.5px solid ${theme.tileBorder}`
                  : isHintFlash
                  ? '2px solid #F59E0B'
                  : '1px solid rgba(255, 255, 255, 0.7)',
              }}
            >
              {isRevealed ? cell.letter : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};
