import { Piece, Settings, Language, StrategyPreference, StockSheet } from '../types';

const STORAGE_KEYS = {
  PIECES: 'cutwizard_pieces_v2',
  SETTINGS: 'cutwizard_settings_v2',
  THEME: 'cutwizard_theme_v2',
  LANG: 'cutwizard_lang_v2',
};

export const DEFAULT_SETTINGS: Settings = {
  boardWidth: 2440,
  boardHeight: 1220,
  kerf: 3,
  trimMargin: 10,
  enableTrimMargin: false,
  strategy: 'auto',
};

export const DEFAULT_PIECES: Piece[] = [
  { id: '1', name: 'Lateral Izquierdo', width: 600, height: 750, quantity: 2, canRotate: false },
  { id: '2', name: 'Puerta Principal', width: 450, height: 750, quantity: 2, canRotate: false },
  { id: '3', name: 'Tapa Superior', width: 900, height: 600, quantity: 1, canRotate: true },
  { id: '4', name: 'Estantes Interiores', width: 864, height: 550, quantity: 3, canRotate: true },
  { id: '5', name: 'Frente Cajón', width: 860, height: 180, quantity: 2, canRotate: false },
];

const finiteOr = (val: unknown, fallback: number, min = 0): number => {
  const n = typeof val === 'number' || typeof val === 'string' ? Number(val) : NaN;
  return Number.isFinite(n) && n >= min ? n : fallback;
};

const VALID_STRATEGIES: StrategyPreference[] = [
  'auto',
  'area-desc',
  'max-dimension-desc',
  'height-desc',
  'width-desc',
  'perimeter-desc',
];

export const loadStoredSettings = (): Settings => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const strategy = VALID_STRATEGIES.includes(parsed.strategy)
      ? (parsed.strategy as StrategyPreference)
      : DEFAULT_SETTINGS.strategy;

    const extraStocks: StockSheet[] = Array.isArray(parsed.extraStocks)
      ? parsed.extraStocks
          .filter((s: unknown): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
          .map((s, idx) => ({
            id: typeof s.id === 'string' && s.id ? s.id : `stock-${idx + 1}`,
            width: finiteOr(s.width, 1000, 1),
            height: finiteOr(s.height, 600, 1),
            quantity: Math.max(1, finiteOr(s.quantity, 1, 1)),
          }))
      : [];

    return {
      boardWidth: finiteOr(parsed.boardWidth, DEFAULT_SETTINGS.boardWidth, 1),
      boardHeight: finiteOr(parsed.boardHeight, DEFAULT_SETTINGS.boardHeight, 1),
      kerf: finiteOr(parsed.kerf, DEFAULT_SETTINGS.kerf, 0),
      trimMargin: finiteOr(parsed.trimMargin, DEFAULT_SETTINGS.trimMargin, 0),
      enableTrimMargin: Boolean(parsed.enableTrimMargin),
      strategy,
      extraStocks,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveStoredSettings = (settings: Settings): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private mode errors
  }
};

export const loadStoredPieces = (): Piece[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PIECES);
    if (raw === null) return DEFAULT_PIECES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_PIECES;
    return parsed.map((p, idx) => ({
      id: p.id || String(idx + 1),
      name: p.name || `Pieza ${idx + 1}`,
      width: finiteOr(p.width, 0, 0),
      height: finiteOr(p.height, 0, 0),
      quantity: Math.max(1, finiteOr(p.quantity, 1, 1)),
      canRotate: p.canRotate !== false,
      color: p.color,
    }));
  } catch {
    return DEFAULT_PIECES;
  }
};

export const saveStoredPieces = (pieces: Piece[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.PIECES, JSON.stringify(pieces));
  } catch {
    // Ignore storage errors
  }
};

export const loadStoredDarkMode = (): boolean => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.THEME);
    if (raw !== null) {
      return raw === 'dark';
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
};

export const saveStoredDarkMode = (isDark: boolean): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
  } catch {
    // Ignore
  }
};

export const loadStoredLanguage = (): Language => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LANG);
    if (raw === 'en' || raw === 'es') return raw;
    return 'es';
  } catch {
    return 'es';
  }
};

export const saveStoredLanguage = (lang: Language): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  } catch {
    // Ignore
  }
};
