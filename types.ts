export type Language = 'es' | 'en';

export interface Piece {
  id: string;
  name?: string;
  width: number;
  height: number;
  quantity: number;
  color?: string;
  canRotate: boolean; // Grain control: if false, piece cannot rotate 90°
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlacedPiece extends Rect {
  id: string;
  originalId: string;
  partNumber: number;
  name?: string;
  color: string;
  isRotated: boolean;
}

export interface GuillotineCut {
  step: number;
  orientation: 'H' | 'V';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cutSize: number; // Distance from sub-panel edge (fence setting)
  cutLength: number; // Length of the through-cut across the sub-panel
  panelW: number;
  panelH: number;
  pieceName?: string;
}

export interface Board {
  id: number;
  width: number;
  height: number;
  trimMargin: number;
  placedPieces: PlacedPiece[];
  freeRects: Rect[];
  cuts: GuillotineCut[];
  efficiency: number;
  waste: number;
  usefulOffcutsCount: number;
}

export type OptimizationStrategy =
  | 'area-desc'
  | 'max-dimension-desc'
  | 'height-desc'
  | 'width-desc'
  | 'perimeter-desc';

export type StrategyPreference = 'auto' | OptimizationStrategy;

export interface OptimizationResult {
  boards: Board[];
  totalBoards: number;
  totalEfficiency: number;
  totalWaste: number;
  unplacedPieces: Piece[];
  strategyUsed: OptimizationStrategy | 'none';
  placedPartsCount: number;
  totalPartsCount: number;
}

export interface StockSheet {
  id: string;
  width: number;
  height: number;
  quantity: number;
}

export interface Settings {
  boardWidth: number;
  boardHeight: number;
  kerf: number;
  trimMargin: number;
  enableTrimMargin: boolean;
  strategy: StrategyPreference;
  extraStocks?: StockSheet[];
}

export interface BoardPreset {
  id: string;
  nameEs: string;
  nameEn: string;
  width: number;
  height: number;
  description: string;
}