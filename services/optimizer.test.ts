import { describe, it, expect } from 'vitest';
import { optimizeCuts } from './optimizer';
import { Piece, Settings } from '../types';

const baseSettings: Settings = {
  boardWidth: 2440,
  boardHeight: 1220,
  kerf: 3,
  trimMargin: 10,
  enableTrimMargin: false,
  strategy: 'auto',
};

describe('optimizeCuts', () => {
  it('never allows kerf phantom wood or overlapping parts after guillotine splits', () => {
    // Regression test: P1 (1500x800) leaves right (937x1220) and bottom (1500x417).
    // P3 (1503x400) MUST NOT fit in the bottom-left strip when kerf=3.
    const pieces: Piece[] = [
      { id: 'p1', name: 'P1', width: 1500, height: 800, quantity: 1, canRotate: false },
      { id: 'p2', name: 'P2', width: 937, height: 1220, quantity: 1, canRotate: false },
      { id: 'p3', name: 'P3', width: 1503, height: 400, quantity: 1, canRotate: false },
    ];

    const res = optimizeCuts(pieces, baseSettings);

    for (const board of res.boards) {
      for (let i = 0; i < board.placedPieces.length; i++) {
        const a = board.placedPieces[i];
        expect(a.x).toBeGreaterThanOrEqual(0);
        expect(a.y).toBeGreaterThanOrEqual(0);
        expect(a.x + a.w).toBeLessThanOrEqual(board.width);
        expect(a.y + a.h).toBeLessThanOrEqual(board.height);

        for (let j = i + 1; j < board.placedPieces.length; j++) {
          const b = board.placedPieces[j];
          const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          expect(overlapX > 0 && overlapY > 0).toBe(false);

          if (overlapX > 0) {
            const gapY = Math.max(a.y - (b.y + b.h), b.y - (a.y + a.h));
            expect(gapY).toBeGreaterThanOrEqual(baseSettings.kerf);
          }
          if (overlapY > 0) {
            const gapX = Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w));
            expect(gapX).toBeGreaterThanOrEqual(baseSettings.kerf);
          }
        }
      }
    }
  });

  it('creates zero empty boards when all pieces exceed usable sheet dimensions', () => {
    const pieces: Piece[] = [
      { id: 'big', name: 'Too Big', width: 3000, height: 500, quantity: 2, canRotate: true },
    ];
    const res = optimizeCuts(pieces, baseSettings);

    expect(res.totalBoards).toBe(0);
    expect(res.boards).toHaveLength(0);
    expect(res.placedPartsCount).toBe(0);
    expect(res.totalPartsCount).toBe(2);
    expect(res.unplacedPieces).toHaveLength(2);
  });

  it('enforces grain lock (canRotate: false) and allows rotation when enabled', () => {
    const locked: Piece[] = [
      { id: 'g1', name: 'Grain', width: 1220, height: 2440, quantity: 1, canRotate: false },
    ];
    const resLocked = optimizeCuts(locked, baseSettings);
    expect(resLocked.totalBoards).toBe(0);
    expect(resLocked.unplacedPieces).toHaveLength(1);

    const free: Piece[] = [
      { id: 'g2', name: 'Free', width: 1220, height: 2440, quantity: 1, canRotate: true },
    ];
    const resFree = optimizeCuts(free, baseSettings);
    expect(resFree.totalBoards).toBe(1);
    expect(resFree.boards[0].placedPieces[0].isRotated).toBe(true);
    expect(resFree.boards[0].cuts).toHaveLength(0);
  });

  it('records accurate sequential guillotine cuts for multiple parts', () => {
    const pieces: Piece[] = [
      { id: 'a', name: 'Side', width: 600, height: 750, quantity: 2, canRotate: false },
      { id: 'b', name: 'Door', width: 450, height: 750, quantity: 2, canRotate: false },
    ];
    const res = optimizeCuts(pieces, baseSettings);

    expect(res.totalBoards).toBe(1);
    expect(res.placedPartsCount).toBe(4);
    const cuts = res.boards[0].cuts;
    expect(cuts.length).toBeGreaterThanOrEqual(4);
    cuts.forEach((c, idx) => {
      expect(c.step).toBe(idx + 1);
      expect(c.cutSize).toBeGreaterThan(0);
      expect(c.cutLength).toBeGreaterThan(0);
    });
  });

  it('respects perimeter trim margin only when enableTrimMargin is true', () => {
    const exact: Piece[] = [
      { id: 'exact', name: 'Full', width: 2440, height: 1220, quantity: 1, canRotate: false },
    ];
    expect(optimizeCuts(exact, { ...baseSettings, enableTrimMargin: false }).totalBoards).toBe(1);
    expect(optimizeCuts(exact, { ...baseSettings, enableTrimMargin: true }).totalBoards).toBe(0);
  });

  it('minimizes cuts and avoids fragmented mid-board gaps on the default cabinet cut list', () => {
    const cabinetPieces: Piece[] = [
      { id: '1', name: 'Lateral Izquierdo', width: 600, height: 750, quantity: 2, canRotate: false },
      { id: '2', name: 'Puerta Principal', width: 450, height: 750, quantity: 2, canRotate: false },
      { id: '3', name: 'Tapa Superior', width: 900, height: 600, quantity: 1, canRotate: true },
      { id: '4', name: 'Estantes Interiores', width: 864, height: 550, quantity: 3, canRotate: true },
      { id: '5', name: 'Frente Cajón', width: 860, height: 180, quantity: 2, canRotate: false },
    ];
    const res = optimizeCuts(cabinetPieces, baseSettings);

    expect(res.totalBoards).toBe(2);
    expect(res.placedPartsCount).toBe(10);
    expect(res.unplacedPieces).toHaveLength(0);

    const totalCuts = res.boards.reduce((acc, b) => acc + b.cuts.length, 0);
    expect(totalCuts).toBeLessThanOrEqual(16);

    const maxOffcutArea = Math.max(
      ...res.boards.flatMap((b) => b.freeRects.map((r) => r.w * r.h))
    );
    expect(maxOffcutArea).toBeGreaterThanOrEqual(2440 * 467);
  });

  it('uses leftover offcuts and mixed stock before opening extra full sheets', () => {
    const pieces: Piece[] = [
      { id: 'big', name: 'Panel', width: 2000, height: 800, quantity: 1, canRotate: false },
      { id: 'small', name: 'Estante', width: 900, height: 500, quantity: 1, canRotate: true },
    ];
    const mixedSettings: Settings = {
      ...baseSettings,
      extraStocks: [{ id: 's1', width: 1000, height: 600, quantity: 1 }],
    };

    const res = optimizeCuts(pieces, mixedSettings);
    expect(res.totalBoards).toBe(2);
    expect(res.placedPartsCount).toBe(2);
    expect(res.unplacedPieces).toHaveLength(0);

    const sizes = res.boards.map((b) => `${b.width}x${b.height}`).sort();
    expect(sizes).toEqual(['1000x600', '2440x1220']);

    // Area-weighted yield across 2440x1220 and 1000x600
    const expectedUsed = 2000 * 800 + 900 * 500;
    const expectedArea = 2440 * 1220 + 1000 * 600;
    expect(res.totalEfficiency).toBeCloseTo((expectedUsed / expectedArea) * 100, 2);
  });

  it('prefers an available smaller offcut when all parts fit inside it', () => {
    const pieces: Piece[] = [
      { id: 'p1', name: 'Tapa', width: 900, height: 500, quantity: 1, canRotate: true },
    ];
    const mixedSettings: Settings = {
      ...baseSettings,
      extraStocks: [{ id: 'offcut', width: 1000, height: 600, quantity: 1 }],
    };

    const res = optimizeCuts(pieces, mixedSettings);
    expect(res.totalBoards).toBe(1);
    expect(res.boards[0].width).toBe(1000);
    expect(res.boards[0].height).toBe(600);
  });
});
