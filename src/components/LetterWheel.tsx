import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LevelTheme } from '../types/game';
import { soundEngine } from '../utils/sound';

interface LetterWheelProps {
  letters: string[];
  theme: LevelTheme;
  disabled?: boolean;
  onWordPreviewChange: (word: string) => void;
  onWordSubmit: (word: string) => void;
}

interface Point {
  x: number;
  y: number;
}

const WHEEL_SIZE = 224;
const CENTER = WHEEL_SIZE / 2;

export const LetterWheel: React.FC<LetterWheelProps> = ({
  letters,
  theme,
  disabled = false,
  onWordPreviewChange,
  onWordSubmit,
}) => {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [pointerPos, setPointerPos] = useState<Point | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const selectedRef = useRef<number[]>([]);
  selectedRef.current = selectedIndices;

  // Reset selection if letters change (level transition or shuffle)
  useEffect(() => {
    setSelectedIndices([]);
    setPointerPos(null);
    setIsDragging(false);
    onWordPreviewChange('');
  }, [letters, onWordPreviewChange]);

  const nodeRadius = letters.length <= 5 ? 28 : letters.length <= 6 ? 26 : letters.length === 7 ? 24 : 22;
  const orbitRadius = letters.length <= 5 ? 70 : letters.length <= 6 ? 73 : 76;

  const letterPositions = useMemo<Point[]>(() => {
    const count = letters.length;
    return letters.map((_, idx) => {
      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
      return {
        x: CENTER + Math.cos(angle) * orbitRadius,
        y: CENTER + Math.sin(angle) * orbitRadius,
      };
    });
  }, [letters, orbitRadius]);

  const getLocalPoint = useCallback((clientX: number, clientY: number): Point | null => {
    const el = wheelRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const scaleX = WHEEL_SIZE / rect.width;
    const scaleY = WHEEL_SIZE / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  const findHitNodeIndex = useCallback(
    (pt: Point): number => {
      const hitRadius = nodeRadius + 10;
      let closestIdx = -1;
      let closestDist = Infinity;
      for (let i = 0; i < letterPositions.length; i++) {
        const pos = letterPositions[i];
        const dx = pt.x - pos.x;
        const dy = pt.y - pos.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= hitRadius && dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }
      return closestIdx;
    },
    [letterPositions, nodeRadius]
  );

  const updateSelection = useCallback(
    (next: number[]) => {
      selectedRef.current = next;
      setSelectedIndices(next);
      onWordPreviewChange(next.map((i) => letters[i]).join(''));
    },
    [letters, onWordPreviewChange]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const pt = getLocalPoint(e.clientX, e.clientY);
    if (!pt) return;

    const hitIdx = findHitNodeIndex(pt);
    if (hitIdx === -1) return;

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if capture is unsupported
    }

    setIsDragging(true);
    setPointerPos(pt);
    soundEngine.playSelect(0);
    updateSelection([hitIdx]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || disabled) return;
    const pt = getLocalPoint(e.clientX, e.clientY);
    if (!pt) return;
    setPointerPos(pt);

    const hitIdx = findHitNodeIndex(pt);
    if (hitIdx === -1) return;

    const current = selectedRef.current;
    // Allow smooth backtracking onto the previous letter
    if (current.length >= 2 && hitIdx === current[current.length - 2]) {
      soundEngine.playDeselect();
      updateSelection(current.slice(0, -1));
      return;
    }

    if (!current.includes(hitIdx)) {
      soundEngine.playSelect(current.length);
      updateSelection([...current, hitIdx]);
    }
  };

  const finishDrag = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    setPointerPos(null);

    const current = selectedRef.current;
    const word = current.map((i) => letters[i]).join('');
    updateSelection([]);
    if (word.length >= 2) {
      onWordSubmit(word);
    }
  }, [isDragging, letters, onWordSubmit, updateSelection]);

  const svgPoints = useMemo(() => {
    const pts = selectedIndices.map((idx) => letterPositions[idx]);
    if (isDragging && pointerPos && pts.length > 0) {
      pts.push(pointerPos);
    }
    return pts;
  }, [selectedIndices, letterPositions, isDragging, pointerPos]);

  const pathData = useMemo(() => {
    if (svgPoints.length < 2) return '';
    return svgPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  }, [svgPoints]);

  return (
    <div
      ref={wheelRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      className="relative rounded-full select-none touch-none"
      style={{
        width: `${WHEEL_SIZE}px`,
        height: `${WHEEL_SIZE}px`,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.36), inset 0 2px 6px rgba(255, 255, 255, 0.95)',
        border: '2px solid rgba(255, 255, 255, 0.85)',
      }}
      aria-label="Letter connection wheel"
    >
      {/* Subtle inner decorative ring */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          inset: '14px',
          border: '1px solid rgba(15, 23, 42, 0.06)',
        }}
      />

      {/* Connecting Swipe Line SVG */}
      <svg
        width={WHEEL_SIZE}
        height={WHEEL_SIZE}
        viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
        className="absolute inset-0 pointer-events-none z-10"
      >
        {pathData && (
          <path
            d={pathData}
            fill="none"
            stroke={theme.lineColor}
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.85}
          />
        )}
      </svg>

      {/* Letter Nodes */}
      {letters.map((letter, idx) => {
        const pos = letterPositions[idx];
        const isSelected = selectedIndices.includes(idx);
        const diameter = nodeRadius * 2;

        return (
          <div
            key={`${idx}-${letter}`}
            className="absolute z-20 flex items-center justify-center rounded-full font-display font-extrabold uppercase transition-transform duration-150 pointer-events-none"
            style={{
              width: `${diameter}px`,
              height: `${diameter}px`,
              left: `${pos.x - nodeRadius}px`,
              top: `${pos.y - nodeRadius}px`,
              fontSize: letters.length >= 8 ? '22px' : '26px',
              backgroundColor: isSelected ? theme.wheelAccent : 'transparent',
              color: isSelected ? '#FFFFFF' : '#1E293B',
              transform: isSelected ? 'scale(1.14)' : 'scale(1)',
              boxShadow: isSelected ? `0 4px 12px ${theme.tileShadow}66` : 'none',
            }}
          >
            {letter}
          </div>
        );
      })}
    </div>
  );
};
