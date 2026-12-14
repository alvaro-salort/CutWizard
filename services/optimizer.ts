import {
  Piece,
  Board,
  Rect,
  GuillotineCut,
  OptimizationResult,
  Settings,
  OptimizationStrategy,
} from '../types';

export const COLOR_PALETTE = [
  '#60a5fa', // Blue 400
  '#34d399', // Emerald 400
  '#f87171', // Red 400
  '#fbbf24', // Amber 400
  '#a78bfa', // Violet 400
  '#38bdf8', // Sky 400
  '#fb923c', // Orange 400
  '#4ade80', // Green 400
  '#e879f9', // Fuchsia 400
  '#2dd4bf', // Teal 400
  '#f472b6', // Pink 400
  '#a3e635', // Lime 400
];

export const generatePieceColor = (index: number): string => {
  return COLOR_PALETTE[index % COLOR_PALETTE.length];
};

const fits = (pieceW: number, pieceH: number, rect: Rect): boolean => {
  return pieceW <= rect.w && pieceH <= rect.h;
};

interface InternalPiece {
  w: number;
  h: number;
  id: string;
  originalId: string;
  name?: string;
  color: string;
  canRotate: boolean;
}

export const STRATEGY_DEFINITIONS: {
  id: OptimizationStrategy;
  sorter: (a: InternalPiece, b: InternalPiece) => number;
}[] = [
  {
    id: 'area-desc',
    sorter: (a, b) => b.w * b.h - a.w * a.h || Math.max(b.w, b.h) - Math.max(a.w, a.h),
  },
  {
    id: 'max-dimension-desc',
    sorter: (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h,
  },
  {
    id: 'height-desc',
    sorter: (a, b) => b.h - a.h || b.w - a.w,
  },
  {
    id: 'width-desc',
    sorter: (a, b) => b.w - a.w || b.h - a.h,
  },
  {
    id: 'perimeter-desc',
    sorter: (a, b) => b.w + b.h - (a.w + a.h) || b.w * b.h - a.w * a.h,
  },
];

/**
 * Places a piece in the top-left corner of `rect`, records the exact guillotine
 * cuts needed to separate it, and returns the remaining disjoint free rectangles.
 *
 * Importantly, after a through-cut of thickness `kerf`, the adjacent sub-panel
 * keeps width `placedW` (or height `placedH`)—NOT `placedW + kerf`—so the saw
 * channel is never double-counted as usable material.
 */
const placeAndSplitGuillotine = (
  board: Board,
  rectIndex: number,
  piece: InternalPiece,
  placedW: number,
  placedH: number,
  isRotated: boolean,
  kerf: number
): void => {
  const rect = board.freeRects[rectIndex];
  const partNumber = board.placedPieces.length + 1;

  board.placedPieces.push({
    x: rect.x,
    y: rect.y,
    w: placedW,
    h: placedH,
    id: piece.id,
    originalId: piece.originalId,
    partNumber,
    name: piece.name,
    color: piece.color,
    isRotated,
  });

  board.freeRects.splice(rectIndex, 1);

  const needsVCut = placedW < rect.w;
  const needsHCut = placedH < rect.h;

  const remW = rect.w - placedW - kerf;
  const remH = rect.h - placedH - kerf;

  // Choose through-cut direction that leaves the larger intact offcut area
  const horizontalFirst = needsHCut && (!needsVCut || remW < remH);

  const pushCut = (
    orientation: 'H' | 'V',
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    cutSize: number,
    cutLength: number,
    panelW: number,
    panelH: number,
    freedPiece: boolean
  ) => {
    board.cuts.push({
      step: board.cuts.length + 1,
      orientation,
      x1,
      y1,
      x2,
      y2,
      cutSize,
      cutLength,
      panelW,
      panelH,
      pieceName: freedPiece ? piece.name : undefined,
    });
  };

  if (!needsHCut && !needsVCut) {
    return;
  }

  if (horizontalFirst) {
    // 1. Horizontal cut across full rect width
    const cutY = rect.y + placedH + kerf / 2;
    pushCut('H', rect.x, cutY, rect.x + rect.w, cutY, placedH, rect.w, rect.w, rect.h, !needsVCut);
    if (remH > 0) {
      board.freeRects.push({
        x: rect.x,
        y: rect.y + placedH + kerf,
        w: rect.w,
        h: remH,
      });
    }

    // 2. Vertical cut across the top strip (height = placedH, never placedH + kerf)
    if (needsVCut) {
      const cutX = rect.x + placedW + kerf / 2;
      pushCut('V', cutX, rect.y, cutX, rect.y + placedH, placedW, placedH, rect.w, placedH, true);
      if (remW > 0) {
        board.freeRects.push({
          x: rect.x + placedW + kerf,
          y: rect.y,
          w: remW,
          h: placedH,
        });
      }
    }
  } else {
    // 1. Vertical cut across full rect height
    if (needsVCut) {
      const cutX = rect.x + placedW + kerf / 2;
      pushCut('V', cutX, rect.y, cutX, rect.y + rect.h, placedW, rect.h, rect.w, rect.h, !needsHCut);
      if (remW > 0) {
        board.freeRects.push({
          x: rect.x + placedW + kerf,
          y: rect.y,
          w: remW,
          h: rect.h,
        });
      }
    }

    // 2. Horizontal cut across the left strip (width = placedW, never placedW + kerf)
    if (needsHCut) {
      const cutY = rect.y + placedH + kerf / 2;
      pushCut('H', rect.x, cutY, rect.x + placedW, cutY, placedH, placedW, placedW, rect.h, true);
      if (remH > 0) {
        board.freeRects.push({
          x: rect.x,
          y: rect.y + placedH + kerf,
          w: placedW,
          h: remH,
        });
      }
    }
  }
};

const runSinglePass = (
  rawPieces: InternalPiece[],
  settings: Settings,
  sorter: (a: InternalPiece, b: InternalPiece) => number
): {
  boards: Board[];
  unplaced: Piece[];
} => {
  const { boardWidth, boardHeight, kerf, trimMargin = 0, enableTrimMargin } = settings;
  const effectiveTrim = enableTrimMargin ? Math.max(0, trimMargin) : 0;
  const safeKerf = Math.max(0, kerf);

  const usableX = effectiveTrim;
  const usableY = effectiveTrim;
  const usableW = Math.max(0, boardWidth - effectiveTrim * 2);
  const usableH = Math.max(0, boardHeight - effectiveTrim * 2);

  const pieces = [...rawPieces].sort(sorter);
  const boards: Board[] = [];
  const unplaced: Piece[] = [];

  const createBoard = (id: number): Board => ({
    id,
    width: boardWidth,
    height: boardHeight,
    trimMargin: effectiveTrim,
    placedPieces: [],
    freeRects: [{ x: usableX, y: usableY, w: usableW, h: usableH }],
    cuts: [],
    efficiency: 0,
    waste: 100,
    usefulOffcutsCount: 0,
  });

  for (const piece of pieces) {
    let placed = false;

    for (const board of boards) {
      let bestRectIndex = -1;
      let minWaste = Number.MAX_VALUE;
      let bestRotated = false;

      for (let i = 0; i < board.freeRects.length; i++) {
        const rect = board.freeRects[i];

        if (fits(piece.w, piece.h, rect)) {
          const waste = rect.w * rect.h - piece.w * piece.h;
          if (waste < minWaste) {
            minWaste = waste;
            bestRectIndex = i;
            bestRotated = false;
          }
        }

        if (piece.canRotate && piece.w !== piece.h && fits(piece.h, piece.w, rect)) {
          const waste = rect.w * rect.h - piece.h * piece.w;
          if (waste < minWaste) {
            minWaste = waste;
            bestRectIndex = i;
            bestRotated = true;
          }
        }
      }

      if (bestRectIndex !== -1) {
        const placedW = bestRotated ? piece.h : piece.w;
        const placedH = bestRotated ? piece.w : piece.h;
        placeAndSplitGuillotine(board, bestRectIndex, piece, placedW, placedH, bestRotated, safeKerf);
        placed = true;
        break;
      }
    }

    if (!placed) {
      const fitsNormal = usableW > 0 && usableH > 0 && piece.w <= usableW && piece.h <= usableH;
      const fitsRotated =
        usableW > 0 && usableH > 0 && piece.canRotate && piece.h <= usableW && piece.w <= usableH;

      if (!fitsNormal && !fitsRotated) {
        unplaced.push({
          id: piece.originalId,
          name: piece.name,
          width: piece.w,
          height: piece.h,
          quantity: 1,
          canRotate: piece.canRotate,
        });
        continue;
      }

      const newBoard = createBoard(boards.length + 1);
      boards.push(newBoard);

      const useRotated = !fitsNormal && fitsRotated;
      const placedW = useRotated ? piece.h : piece.w;
      const placedH = useRotated ? piece.w : piece.h;
      placeAndSplitGuillotine(newBoard, 0, piece, placedW, placedH, useRotated, safeKerf);
    }
  }

  boards.forEach((b) => {
    const usedArea = b.placedPieces.reduce((acc, p) => acc + p.w * p.h, 0);
    const totalArea = b.width * b.height;
    b.efficiency = totalArea > 0 ? (usedArea / totalArea) * 100 : 0;
    b.waste = 100 - b.efficiency;
    b.usefulOffcutsCount = b.freeRects.filter((r) => r.w >= 300 && r.h >= 300).length;
  });

  return { boards, unplaced };
};

export const optimizeCuts = (
  piecesInput: Piece[],
  settings: Settings
): OptimizationResult => {
  const allPieces: InternalPiece[] = [];
  let totalPartsCount = 0;

  piecesInput.forEach((p, idx) => {
    if (p.width <= 0 || p.height <= 0 || p.quantity <= 0) return;
    totalPartsCount += p.quantity;

    for (let i = 0; i < p.quantity; i++) {
      allPieces.push({
        w: p.width,
        h: p.height,
        id: `${p.id}-${i}`,
        originalId: p.id,
        name: p.name || `#${idx + 1}`,
        color: p.color || generatePieceColor(idx),
        canRotate: p.canRotate !== false,
      });
    }
  });

  if (allPieces.length === 0) {
    return {
      boards: [],
      totalBoards: 0,
      totalEfficiency: 0,
      totalWaste: 0,
      unplacedPieces: [],
      strategyUsed: 'none',
      placedPartsCount: 0,
      totalPartsCount: 0,
    };
  }

  const strategiesToRun =
    settings.strategy && settings.strategy !== 'auto'
      ? STRATEGY_DEFINITIONS.filter((s) => s.id === settings.strategy)
      : STRATEGY_DEFINITIONS;

  let bestSolution: {
    boards: Board[];
    unplaced: Piece[];
    strategyId: OptimizationStrategy;
    score: number;
  } | null = null;

  for (const strategy of strategiesToRun) {
    const outcome = runSinglePass(allPieces, settings, strategy.sorter);
    const avgEfficiency =
      outcome.boards.length > 0
        ? outcome.boards.reduce((acc, b) => acc + b.efficiency, 0) / outcome.boards.length
        : 0;

    // Prefer: 1) fewest unplaced parts, 2) fewest boards, 3) highest efficiency,
    // 4) largest single offcut area on the last board (compact remainder)
    const lastBoard = outcome.boards[outcome.boards.length - 1];
    const maxLastOffcut = lastBoard
      ? Math.max(0, ...lastBoard.freeRects.map((r) => r.w * r.h))
      : 0;
    const boardArea = Math.max(1, settings.boardWidth * settings.boardHeight);

    const score =
      avgEfficiency * 10 +
      (maxLastOffcut / boardArea) * 5 -
      outcome.boards.length * 1000 -
      outcome.unplaced.length * 100000;

    if (!bestSolution || score > bestSolution.score) {
      bestSolution = {
        boards: outcome.boards,
        unplaced: outcome.unplaced,
        strategyId: strategy.id,
        score,
      };
    }
  }

  const winner = bestSolution!;
  const boardsCount = winner.boards.length;
  const totalEfficiency =
    boardsCount > 0
      ? winner.boards.reduce((acc, b) => acc + b.efficiency, 0) / boardsCount
      : 0;
  const placedPartsCount = winner.boards.reduce((acc, b) => acc + b.placedPieces.length, 0);

  return {
    boards: winner.boards,
    totalBoards: boardsCount,
    totalEfficiency,
    totalWaste: boardsCount > 0 ? 100 - totalEfficiency : 0,
    unplacedPieces: winner.unplaced,
    strategyUsed: winner.strategyId,
    placedPartsCount,
    totalPartsCount,
  };
};