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

interface StockUnit {
  width: number;
  height: number;
}

type FitRule = 'baf' | 'bssf' | 'blsf' | 'emf';
type SplitRule = 'short-axis' | 'long-axis' | 'max-area' | 'h-first' | 'v-first' | 'trim-scrap';
type FirstOrientation = 'tall' | 'wide';
type SorterFn = (a: InternalPiece, b: InternalPiece) => number;

export const STRATEGY_DEFINITIONS: {
  id: OptimizationStrategy;
  sorter: SorterFn;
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

const createDimensionFrequencySorter = (pieces: InternalPiece[]): SorterFn => {
  const freq = new Map<number, number>();
  for (const p of pieces) {
    freq.set(p.w, (freq.get(p.w) || 0) + 1);
    freq.set(p.h, (freq.get(p.h) || 0) + 1);
  }
  return (a, b) => {
    const fa = Math.max(freq.get(a.w) || 0, freq.get(a.h) || 0);
    const fb = Math.max(freq.get(b.w) || 0, freq.get(b.h) || 0);
    return fb - fa || b.w * b.h - a.w * a.h;
  };
};

const scoreCandidateRect = (
  fitRule: FitRule,
  rect: Rect,
  pw: number,
  ph: number
): [number, number] => {
  const dw = rect.w - pw;
  const dh = rect.h - ph;
  const minSide = Math.min(dw, dh);
  const maxSide = Math.max(dw, dh);
  if (fitRule === 'emf') {
    const exactEdges = (dw === 0 ? 1 : 0) + (dh === 0 ? 1 : 0);
    return [-exactEdges * 1e9 + minSide, maxSide];
  }
  if (fitRule === 'baf') {
    return [rect.w * rect.h - pw * ph, minSide];
  }
  if (fitRule === 'bssf') {
    return [minSide, maxSide];
  }
  return [maxSide, minSide];
};

const chooseHorizontalFirst = (
  splitRule: SplitRule,
  rect: Rect,
  placedW: number,
  placedH: number,
  kerf: number
): boolean => {
  const needsVCut = placedW < rect.w;
  const needsHCut = placedH < rect.h;
  if (!needsHCut) return false;
  if (!needsVCut) return true;

  const remW = rect.w - placedW - kerf;
  const remH = rect.h - placedH - kerf;

  if (splitRule === 'short-axis') return remW < remH;
  if (splitRule === 'long-axis') return remW >= remH;
  if (splitRule === 'h-first') return true;
  if (splitRule === 'v-first') return false;
  if (splitRule === 'trim-scrap') {
    if (remW < 300 && remH >= 300) return false;
    if (remH < 300 && remW >= 300) return true;
  }

  const hMax = Math.max(rect.w * Math.max(0, remH), Math.max(0, remW) * placedH);
  const vMax = Math.max(Math.max(0, remW) * rect.h, placedW * Math.max(0, remH));
  return hMax >= vMax;
};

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
  kerf: number,
  splitRule: SplitRule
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

  if (!needsHCut && !needsVCut) {
    return;
  }

  const horizontalFirst = chooseHorizontalFirst(splitRule, rect, placedW, placedH, kerf);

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

const finalizeBoardMetrics = (board: Board): void => {
  const usedArea = board.placedPieces.reduce((acc, p) => acc + p.w * p.h, 0);
  const totalArea = board.width * board.height;
  board.efficiency = totalArea > 0 ? (usedArea / totalArea) * 100 : 0;
  board.waste = 100 - board.efficiency;
  board.usefulOffcutsCount = board.freeRects.filter((r) => r.w >= 300 && r.h >= 300).length;
};

const pieceFitsInDimensions = (
  piece: InternalPiece,
  usableW: number,
  usableH: number
): { fitsNormal: boolean; fitsRotated: boolean } => ({
  fitsNormal: usableW > 0 && usableH > 0 && piece.w <= usableW && piece.h <= usableH,
  fitsRotated:
    usableW > 0 && usableH > 0 && piece.canRotate && piece.h <= usableW && piece.w <= usableH,
});

const runSinglePass = (
  rawPieces: InternalPiece[],
  settings: Settings,
  sorter: SorterFn,
  fitRule: FitRule = 'baf',
  splitRule: SplitRule = 'short-axis',
  firstOrientation?: FirstOrientation,
  bestBoardMode = false,
  extraStockPool: StockUnit[] = [],
  preferExtraStock = false
): {
  boards: Board[];
  unplaced: Piece[];
} => {
  const { boardWidth, boardHeight, kerf, trimMargin = 0, enableTrimMargin } = settings;
  const effectiveTrim = enableTrimMargin ? Math.max(0, trimMargin) : 0;
  const safeKerf = Math.max(0, kerf);

  const pieces = [...rawPieces].sort(sorter);
  const boards: Board[] = [];
  const unplaced: Piece[] = [];
  const availableExtras = extraStockPool.map((s) => ({ ...s }));

  const createBoard = (id: number, w: number, h: number): Board => {
    const usableW = Math.max(0, w - effectiveTrim * 2);
    const usableH = Math.max(0, h - effectiveTrim * 2);
    return {
      id,
      width: w,
      height: h,
      trimMargin: effectiveTrim,
      placedPieces: [],
      freeRects: [{ x: effectiveTrim, y: effectiveTrim, w: usableW, h: usableH }],
      cuts: [],
      efficiency: 0,
      waste: 100,
      usefulOffcutsCount: 0,
    };
  };

  for (const piece of pieces) {
    let bestBoardIndex = -1;
    let bestRectIndex = -1;
    let bestScore: [number, number] | null = null;
    let bestRotated = false;

    for (let bi = 0; bi < boards.length; bi++) {
      const board = boards[bi];

      for (let i = 0; i < board.freeRects.length; i++) {
        const rect = board.freeRects[i];

        if (fits(piece.w, piece.h, rect)) {
          const score = scoreCandidateRect(fitRule, rect, piece.w, piece.h);
          if (
            !bestScore ||
            score[0] < bestScore[0] ||
            (score[0] === bestScore[0] && score[1] < bestScore[1])
          ) {
            bestScore = score;
            bestBoardIndex = bi;
            bestRectIndex = i;
            bestRotated = false;
          }
        }

        if (piece.canRotate && piece.w !== piece.h && fits(piece.h, piece.w, rect)) {
          const score = scoreCandidateRect(fitRule, rect, piece.h, piece.w);
          if (
            !bestScore ||
            score[0] < bestScore[0] ||
            (score[0] === bestScore[0] && score[1] < bestScore[1])
          ) {
            bestScore = score;
            bestBoardIndex = bi;
            bestRectIndex = i;
            bestRotated = true;
          }
        }
      }

      if (!bestBoardMode && bestRectIndex !== -1) {
        break;
      }
    }

    if (bestBoardIndex !== -1 && bestRectIndex !== -1) {
      const placedW = bestRotated ? piece.h : piece.w;
      const placedH = bestRotated ? piece.w : piece.h;
      placeAndSplitGuillotine(
        boards[bestBoardIndex],
        bestRectIndex,
        piece,
        placedW,
        placedH,
        bestRotated,
        safeKerf,
        splitRule
      );
      continue;
    }

    const pickExtraBoard = (): { w: number; h: number; fitsNormal: boolean; fitsRotated: boolean } | null => {
      for (let idx = 0; idx < availableExtras.length; idx++) {
        const extra = availableExtras[idx];
        const euW = Math.max(0, extra.width - effectiveTrim * 2);
        const euH = Math.max(0, extra.height - effectiveTrim * 2);
        const fit = pieceFitsInDimensions(piece, euW, euH);
        if (fit.fitsNormal || fit.fitsRotated) {
          availableExtras.splice(idx, 1);
          return { w: extra.width, h: extra.height, ...fit };
        }
      }
      return null;
    };

    const mainUsableW = Math.max(0, boardWidth - effectiveTrim * 2);
    const mainUsableH = Math.max(0, boardHeight - effectiveTrim * 2);
    const mainFit = pieceFitsInDimensions(piece, mainUsableW, mainUsableH);

    let chosenBoard: { w: number; h: number; fitsNormal: boolean; fitsRotated: boolean } | null = null;
    if (preferExtraStock) {
      chosenBoard = pickExtraBoard();
      if (!chosenBoard && (mainFit.fitsNormal || mainFit.fitsRotated)) {
        chosenBoard = { w: boardWidth, h: boardHeight, ...mainFit };
      }
    } else {
      if (mainFit.fitsNormal || mainFit.fitsRotated) {
        chosenBoard = { w: boardWidth, h: boardHeight, ...mainFit };
      } else {
        chosenBoard = pickExtraBoard();
      }
    }

    if (!chosenBoard) {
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

    const newBoard = createBoard(boards.length + 1, chosenBoard.w, chosenBoard.h);
    boards.push(newBoard);

    let useRotated = !chosenBoard.fitsNormal && chosenBoard.fitsRotated;
    if (chosenBoard.fitsNormal && chosenBoard.fitsRotated && firstOrientation && piece.w !== piece.h) {
      useRotated = firstOrientation === 'tall' ? piece.h < piece.w : piece.w < piece.h;
    }
    const placedW = useRotated ? piece.h : piece.w;
    const placedH = useRotated ? piece.w : piece.h;
    placeAndSplitGuillotine(
      newBoard,
      0,
      piece,
      placedW,
      placedH,
      useRotated,
      safeKerf,
      splitRule
    );
  }

  boards.forEach(finalizeBoardMetrics);

  return { boards, unplaced };
};

const boardQualityScore = (board: Board, refBoardArea: number): number => {
  const useful = board.freeRects.filter((r) => r.w >= 300 && r.h >= 300);
  const usefulArea = useful.reduce((acc, r) => acc + r.w * r.h, 0);
  const maxUseful = useful.length > 0 ? Math.max(...useful.map((r) => r.w * r.h)) : 0;
  const scrapCount = board.freeRects.filter((r) => r.w < 300 || r.h < 300).length;
  const normArea = Math.max(1, board.width * board.height, refBoardArea);

  return (
    (usefulArea / normArea) * 100 +
    (maxUseful / normArea) * 60 -
    board.cuts.length * 2.5 -
    scrapCount * 3 -
    board.freeRects.length * 1.5
  );
};

export const optimizeCuts = (
  piecesInput: Piece[],
  settings: Settings
): OptimizationResult => {
  const allPieces: InternalPiece[] = [];
  const piecesById = new Map<string, InternalPiece>();
  let totalPartsCount = 0;

  piecesInput.forEach((p, idx) => {
    if (p.width <= 0 || p.height <= 0 || p.quantity <= 0) return;
    totalPartsCount += p.quantity;

    for (let i = 0; i < p.quantity; i++) {
      const internal: InternalPiece = {
        w: p.width,
        h: p.height,
        id: `${p.id}-${i}`,
        originalId: p.id,
        name: p.name || `#${idx + 1}`,
        color: p.color || generatePieceColor(idx),
        canRotate: p.canRotate !== false,
      };
      allPieces.push(internal);
      piecesById.set(internal.id, internal);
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

  // Expand finite extra stock sheets/offcuts sorted smallest area first
  const extraStockPool: StockUnit[] = [];
  (settings.extraStocks || []).forEach((s) => {
    if (s.width <= 0 || s.height <= 0 || s.quantity <= 0) return;
    for (let i = 0; i < s.quantity; i++) {
      extraStockPool.push({ width: s.width, height: s.height });
    }
  });
  extraStockPool.sort((a, b) => a.width * a.height - b.width * b.height);

  const isAuto = !settings.strategy || settings.strategy === 'auto';
  const strategiesToRun: { id: OptimizationStrategy; sorter: SorterFn }[] = isAuto
    ? [
        ...STRATEGY_DEFINITIONS,
        { id: 'area-desc', sorter: createDimensionFrequencySorter(allPieces) },
      ]
    : STRATEGY_DEFINITIONS.filter((s) => s.id === settings.strategy);

  const isLargeBatch = allPieces.length > 80;
  const fitRules: FitRule[] = isLargeBatch ? ['baf', 'bssf'] : ['baf', 'bssf', 'blsf', 'emf'];
  const splitRules: SplitRule[] = isLargeBatch
    ? ['short-axis', 'max-area', 'h-first']
    : ['short-axis', 'long-axis', 'max-area', 'h-first', 'v-first', 'trim-scrap'];
  const firstOrientations: FirstOrientation[] = isLargeBatch ? ['tall'] : ['tall', 'wide'];
  const boardModes = isLargeBatch ? [false] : [false, true];
  const extraStockModes = extraStockPool.length > 0 ? [true, false] : [false];

  const mainBoardArea = Math.max(1, settings.boardWidth * settings.boardHeight);

  let bestSolution: {
    boards: Board[];
    unplaced: Piece[];
    strategyId: OptimizationStrategy;
    score: number;
  } | null = null;

  for (const strategy of strategiesToRun) {
    for (const fitRule of fitRules) {
      for (const splitRule of splitRules) {
        for (const firstOrientation of firstOrientations) {
          for (const bestBoardMode of boardModes) {
            for (const preferExtraStock of extraStockModes) {
              const outcome = runSinglePass(
                allPieces,
                settings,
                strategy.sorter,
                fitRule,
                splitRule,
                firstOrientation,
                bestBoardMode,
                extraStockPool,
                preferExtraStock
              );

              const totalStockArea = outcome.boards.reduce(
                (acc, b) => acc + b.width * b.height,
                0
              );
              const totalUsedArea = outcome.boards.reduce(
                (acc, b) => acc + b.placedPieces.reduce((s, p) => s + p.w * p.h, 0),
                0
              );
              const weightedEfficiency =
                totalStockArea > 0 ? (totalUsedArea / totalStockArea) * 100 : 0;

              const qualitySum = outcome.boards.reduce(
                (acc, b) => acc + boardQualityScore(b, mainBoardArea),
                0
              );

              // Priority: 1) fewest unplaced parts, 2) lowest total stock area used,
              // 3) fewest sheets, 4) highest efficiency & cleanest offcuts
              const score =
                weightedEfficiency * 10 +
                qualitySum -
                (totalStockArea / mainBoardArea) * 10000 -
                outcome.boards.length * 500 -
                outcome.unplaced.length * 1000000;

              if (!bestSolution || score > bestSolution.score) {
                bestSolution = {
                  boards: outcome.boards,
                  unplaced: outcome.unplaced,
                  strategyId: strategy.id,
                  score,
                };
              }
            }
          }
        }
      }
    }
  }

  // Phase 2: Re-optimize each board independently at its exact dimensions
  const winner = bestSolution!;
  const refinedBoards = winner.boards.map((board) => {
    if (board.placedPieces.length <= 1 || board.placedPieces.length > 40) {
      return board;
    }

    const boardPieces = board.placedPieces
      .map((p) => piecesById.get(p.id))
      .filter((p): p is InternalPiece => Boolean(p));

    if (boardPieces.length !== board.placedPieces.length) {
      return board;
    }

    const boardSettings: Settings = {
      ...settings,
      boardWidth: board.width,
      boardHeight: board.height,
      extraStocks: [],
    };
    const thisBoardArea = Math.max(1, board.width * board.height);

    let bestBoard = board;
    let bestBoardScore = boardQualityScore(board, thisBoardArea);

    const boardSorters = isAuto
      ? [
          ...STRATEGY_DEFINITIONS,
          { id: 'area-desc' as const, sorter: createDimensionFrequencySorter(boardPieces) },
        ]
      : strategiesToRun;

    for (const strategy of boardSorters) {
      for (const fitRule of fitRules) {
        for (const splitRule of splitRules) {
          for (const firstOrientation of firstOrientations) {
            const candidate = runSinglePass(
              boardPieces,
              boardSettings,
              strategy.sorter,
              fitRule,
              splitRule,
              firstOrientation,
              false
            );
            if (candidate.boards.length === 1 && candidate.unplaced.length === 0) {
              const candBoard = candidate.boards[0];
              const candScore = boardQualityScore(candBoard, thisBoardArea);
              if (candScore > bestBoardScore) {
                bestBoardScore = candScore;
                candBoard.id = board.id;
                bestBoard = candBoard;
              }
            }
          }
        }
      }
    }

    return bestBoard;
  });

  const boardsCount = refinedBoards.length;
  const totalBoardArea = refinedBoards.reduce((acc, b) => acc + b.width * b.height, 0);
  const totalUsedArea = refinedBoards.reduce(
    (acc, b) => acc + b.placedPieces.reduce((s, p) => s + p.w * p.h, 0),
    0
  );
  const totalEfficiency = totalBoardArea > 0 ? (totalUsedArea / totalBoardArea) * 100 : 0;
  const placedPartsCount = refinedBoards.reduce((acc, b) => acc + b.placedPieces.length, 0);

  return {
    boards: refinedBoards,
    totalBoards: boardsCount,
    totalEfficiency,
    totalWaste: boardsCount > 0 ? 100 - totalEfficiency : 0,
    unplacedPieces: winner.unplaced,
    strategyUsed: winner.strategyId,
    placedPartsCount,
    totalPartsCount,
  };
};