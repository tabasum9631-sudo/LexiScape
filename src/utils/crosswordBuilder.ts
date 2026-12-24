import { GridCell, WordPlacement } from '../types/game';

export interface BuiltCrossword {
  placements: WordPlacement[];
  rows: number;
  cols: number;
  cells: Map<string, GridCell>;
}

export function canFormWord(word: string, availableLetters: string[]): boolean {
  const counts = new Map<string, number>();
  for (const ch of availableLetters) {
    const upper = ch.toUpperCase();
    counts.set(upper, (counts.get(upper) ?? 0) + 1);
  }
  for (const ch of word.toUpperCase()) {
    const remaining = counts.get(ch) ?? 0;
    if (remaining <= 0) return false;
    counts.set(ch, remaining - 1);
  }
  return true;
}

export function normalizeWord(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'SS');
}

function key(r: number, c: number): string {
  return `${r},${c}`;
}

function canPlaceWord(
  board: Map<string, string>,
  word: string,
  row: number,
  col: number,
  dir: 'H' | 'V',
  requireIntersection: boolean
): number {
  const dr = dir === 'V' ? 1 : 0;
  const dc = dir === 'H' ? 1 : 0;

  // Cell immediately before start and immediately after end must be empty
  if (board.has(key(row - dr, col - dc))) return -1;
  if (board.has(key(row + dr * word.length, col + dc * word.length))) return -1;

  let intersections = 0;

  for (let i = 0; i < word.length; i++) {
    const r = row + dr * i;
    const c = col + dc * i;
    const existing = board.get(key(r, c));

    if (existing !== undefined) {
      if (existing !== word[i]) return -1;
      intersections++;
    } else {
      // Check perpendicular neighbors so parallel words don't touch without crossing
      if (dir === 'H') {
        if (board.has(key(r - 1, c)) || board.has(key(r + 1, c))) return -1;
      } else {
        if (board.has(key(r, c - 1)) || board.has(key(r, c + 1))) return -1;
      }
    }
  }

  if (requireIntersection && intersections === 0) return -1;
  return intersections;
}

function placeOnBoard(
  board: Map<string, string>,
  word: string,
  row: number,
  col: number,
  dir: 'H' | 'V'
): Array<[string, string | undefined]> {
  const dr = dir === 'V' ? 1 : 0;
  const dc = dir === 'H' ? 1 : 0;
  const undo: Array<[string, string | undefined]> = [];

  for (let i = 0; i < word.length; i++) {
    const k = key(row + dr * i, col + dc * i);
    undo.push([k, board.get(k)]);
    board.set(k, word[i]);
  }
  return undo;
}

function undoPlace(board: Map<string, string>, undo: Array<[string, string | undefined]>) {
  for (const [k, prev] of undo) {
    if (prev === undefined) {
      board.delete(k);
    } else {
      board.set(k, prev);
    }
  }
}

function getBounds(board: Map<string, string>) {
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;

  for (const k of board.keys()) {
    const [r, c] = k.split(',').map(Number);
    if (r < minR) minR = r;
    if (r > maxR) maxR = r;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }

  return {
    minR,
    maxR,
    minC,
    maxC,
    rows: maxR - minR + 1,
    cols: maxC - minC + 1,
  };
}

export function buildCrosswordLayout(rawWords: string[]): BuiltCrossword {
  const words = [...rawWords]
    .map((w) => w.toUpperCase())
    .sort((a, b) => b.length - a.length || a.localeCompare(b));

  const board = new Map<string, string>();
  const currentPlacements: WordPlacement[] = [];

  const best: { placements: WordPlacement[] | null; score: number } = {
    placements: null,
    score: Infinity,
  };

  // Place first word horizontally at (0,0)
  const first = words[0];
  placeOnBoard(board, first, 0, 0, 'H');
  currentPlacements.push({ word: first, row: 0, col: 0, dir: 'H' });

  let iterations = 0;
  const MAX_ITERATIONS = 4000;

  function search(wordIdx: number, totalIntersections: number) {
    if (iterations > MAX_ITERATIONS) return;
    iterations++;

    if (wordIdx === words.length) {
      const bounds = getBounds(board);
      // Favor compact grids that fit portrait viewport nicely (slight preference for cols <= 9, balanced aspect)
      const area = bounds.rows * bounds.cols;
      const aspectPenalty = Math.abs(bounds.cols - bounds.rows) * 1.5;
      const widePenalty = bounds.cols > 9 ? (bounds.cols - 9) * 12 : 0;
      const score = area + aspectPenalty + widePenalty - totalIntersections * 3;
      if (score < best.score) {
        best.score = score;
        best.placements = currentPlacements.map((p) => ({ ...p }));
      }
      return;
    }

    const word = words[wordIdx];
    const candidates: Array<{ row: number; col: number; dir: 'H' | 'V'; intersections: number }> = [];

    // Find candidate placements intersecting existing letters on the board
    const seen = new Set<string>();
    for (const [cellKey, cellLetter] of board.entries()) {
      const [br, bc] = cellKey.split(',').map(Number);
      for (let i = 0; i < word.length; i++) {
        if (word[i] !== cellLetter) continue;

        for (const dir of ['H', 'V'] as const) {
          const r = dir === 'V' ? br - i : br;
          const c = dir === 'H' ? bc - i : bc;
          const candKey = `${r},${c},${dir}`;
          if (seen.has(candKey)) continue;
          seen.add(candKey);

          const intersections = canPlaceWord(board, word, r, c, dir, true);
          if (intersections > 0) {
            candidates.push({ row: r, col: c, dir, intersections });
          }
        }
      }
    }

    // Prioritize higher intersections first
    candidates.sort((a, b) => b.intersections - a.intersections);

    // Limit branching factor for speed
    const limit = Math.min(candidates.length, 6);
    for (let cIdx = 0; cIdx < limit; cIdx++) {
      const cand = candidates[cIdx];
      const undo = placeOnBoard(board, word, cand.row, cand.col, cand.dir);
      currentPlacements.push({ word, row: cand.row, col: cand.col, dir: cand.dir });
      search(wordIdx + 1, totalIntersections + cand.intersections);
      currentPlacements.pop();
      undoPlace(board, undo);
    }
  }

  search(1, 0);

  if (!best.placements) {
    throw new Error(`Could not build connected crossword for words: ${words.join(', ')}`);
  }

  // Normalize coordinates so minR = 0, minC = 0
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;

  for (const p of best.placements) {
    const dr = p.dir === 'V' ? 1 : 0;
    const dc = p.dir === 'H' ? 1 : 0;
    for (let i = 0; i < p.word.length; i++) {
      const r = p.row + dr * i;
      const c = p.col + dc * i;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (c < minC) minC = c;
      if (c > maxC) maxC = c;
    }
  }

  const normalizedPlacements: WordPlacement[] = best.placements.map((p) => ({
    word: p.word,
    row: p.row - minR,
    col: p.col - minC,
    dir: p.dir,
  }));

  const cells = new Map<string, GridCell>();
  for (const p of normalizedPlacements) {
    const dr = p.dir === 'V' ? 1 : 0;
    const dc = p.dir === 'H' ? 1 : 0;
    for (let i = 0; i < p.word.length; i++) {
      const r = p.row + dr * i;
      const c = p.col + dc * i;
      const k = key(r, c);
      const existing = cells.get(k);
      if (existing) {
        if (!existing.words.includes(p.word)) {
          existing.words.push(p.word);
        }
      } else {
        cells.set(k, {
          row: r,
          col: c,
          letter: p.word[i],
          words: [p.word],
        });
      }
    }
  }

  return {
    placements: normalizedPlacements,
    rows: maxR - minR + 1,
    cols: maxC - minC + 1,
    cells,
  };
}
