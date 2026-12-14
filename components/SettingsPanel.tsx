import React from 'react';
import { Sliders, Layers, Cpu } from 'lucide-react';
import { Settings, BoardPreset, Language, StrategyPreference } from '../types';
import { TRANSLATIONS } from '../services/i18n';

interface SettingsPanelProps {
  settings: Settings;
  onChange: (newSettings: Settings) => void;
  darkMode: boolean;
  lang: Language;
}

export const BOARD_PRESETS: BoardPreset[] = [
  {
    id: 'melamina-std-1',
    nameEs: 'Melamina Estándar',
    nameEn: 'Standard Melamine',
    width: 2750,
    height: 1830,
    description: '2750 × 1830 mm',
  },
  {
    id: 'mdf-std',
    nameEs: 'Placa Comercial',
    nameEn: 'Commercial MDF',
    width: 2600,
    height: 1830,
    description: '2600 × 1830 mm',
  },
  {
    id: 'madera-std',
    nameEs: 'Fenólico / Terciado',
    nameEn: 'Plywood (8×4 ft)',
    width: 2440,
    height: 1220,
    description: '2440 × 1220 mm',
  },
  {
    id: 'mediana',
    nameEs: 'Placa Compacta',
    nameEn: 'Compact Sheet',
    width: 2140,
    height: 1600,
    description: '2140 × 1600 mm',
  },
  {
    id: 'cuadrada',
    nameEs: 'Placa Cuadrada',
    nameEn: 'Square Sheet',
    width: 1830,
    height: 1830,
    description: '1830 × 1830 mm',
  },
];

const STRATEGY_KEYS: StrategyPreference[] = [
  'auto',
  'area-desc',
  'max-dimension-desc',
  'height-desc',
  'width-desc',
  'perimeter-desc',
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onChange,
  darkMode,
  lang,
}) => {
  const t = TRANSLATIONS[lang];

  const handleNumericChange = (
    field: 'boardWidth' | 'boardHeight' | 'kerf' | 'trimMargin',
    rawValue: string
  ) => {
    const parsed = rawValue === '' ? 0 : Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    onChange({
      ...settings,
      [field]: Math.max(0, parsed),
    });
  };

  const handleBlurClamp = (
    field: 'boardWidth' | 'boardHeight',
    minVal: number
  ) => {
    if (settings[field] < minVal) {
      onChange({
        ...settings,
        [field]: minVal,
      });
    }
  };

  const handleApplyPreset = (preset: BoardPreset) => {
    onChange({
      ...settings,
      boardWidth: preset.width,
      boardHeight: preset.height,
    });
  };

  return (
    <div
      className={`rounded-2xl shadow-sm border p-4 sm:p-5 transition-colors duration-200 ${
        darkMode
          ? 'bg-gray-800/80 border-gray-700/80 text-gray-100'
          : 'bg-white border-gray-200 text-gray-800'
      }`}
    >
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-blue-500" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {t.boardParams}
          </h2>
        </div>
      </div>

      {/* Presets */}
      <div className="mb-4">
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" />
          {t.commercialPresets}:
        </span>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {BOARD_PRESETS.map((preset) => {
            const isSelected =
              settings.boardWidth === preset.width && settings.boardHeight === preset.height;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className={`px-2.5 py-1.5 text-left rounded-lg text-xs font-medium transition-all border ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/80 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-400 shadow-sm'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-gray-50/50 dark:bg-gray-750 text-gray-600 dark:text-gray-300'
                }`}
              >
                <div className="font-semibold truncate">
                  {lang === 'en' ? preset.nameEn : preset.nameEs}
                </div>
                <div className="text-[10px] opacity-75">{preset.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Measurements */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="board-width"
              className="text-xs font-medium text-gray-600 dark:text-gray-300 block mb-1"
            >
              {t.boardWidth}
            </label>
            <input
              id="board-width"
              name="boardWidth"
              type="number"
              min="100"
              step="1"
              value={settings.boardWidth || ''}
              onChange={(e) => handleNumericChange('boardWidth', e.target.value)}
              onBlur={() => handleBlurClamp('boardWidth', 100)}
              className={`w-full px-3 py-2 rounded-lg border text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                darkMode
                  ? 'bg-gray-700/60 border-gray-600 text-white'
                  : 'bg-gray-50 border-gray-300 text-gray-900'
              }`}
            />
          </div>
          <div>
            <label
              htmlFor="board-height"
              className="text-xs font-medium text-gray-600 dark:text-gray-300 block mb-1"
            >
              {t.boardHeight}
            </label>
            <input
              id="board-height"
              name="boardHeight"
              type="number"
              min="100"
              step="1"
              value={settings.boardHeight || ''}
              onChange={(e) => handleNumericChange('boardHeight', e.target.value)}
              onBlur={() => handleBlurClamp('boardHeight', 100)}
              className={`w-full px-3 py-2 rounded-lg border text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                darkMode
                  ? 'bg-gray-700/60 border-gray-600 text-white'
                  : 'bg-gray-50 border-gray-300 text-gray-900'
              }`}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="board-kerf"
              className="text-xs font-medium text-gray-600 dark:text-gray-300 block mb-1"
            >
              {t.kerfLabel}
            </label>
            <input
              id="board-kerf"
              name="kerf"
              type="number"
              min="0"
              max="20"
              step="0.5"
              value={settings.kerf}
              onChange={(e) => handleNumericChange('kerf', e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                darkMode
                  ? 'bg-gray-700/60 border-gray-600 text-white'
                  : 'bg-gray-50 border-gray-300 text-gray-900'
              }`}
            />
            <span className="text-[10px] text-gray-400 mt-0.5 block">{t.kerfHelp}</span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="board-trim-margin"
                className="text-xs font-medium text-gray-600 dark:text-gray-300"
              >
                {t.trimLabel}
              </label>
              <input
                type="checkbox"
                id="enable-trim-margin"
                name="enableTrimMargin"
                aria-label={t.trimToggleLabel}
                title={t.trimToggleLabel}
                checked={!!settings.enableTrimMargin}
                onChange={(e) => onChange({ ...settings, enableTrimMargin: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
              />
            </div>
            <input
              id="board-trim-margin"
              name="trimMargin"
              type="number"
              min="0"
              max="100"
              step="1"
              disabled={!settings.enableTrimMargin}
              value={settings.trimMargin}
              onChange={(e) => handleNumericChange('trimMargin', e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border text-sm font-semibold outline-none transition-all ${
                !settings.enableTrimMargin
                  ? 'opacity-40 bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 cursor-not-allowed text-gray-400 dark:text-gray-500'
                  : darkMode
                  ? 'bg-gray-700/60 border-gray-600 text-white focus:ring-2 focus:ring-blue-500'
                  : 'bg-gray-50 border-gray-300 text-gray-900 focus:ring-2 focus:ring-blue-500'
              }`}
            />
            <span className="text-[10px] text-gray-400 mt-0.5 block">
              {settings.enableTrimMargin ? t.trimHelpOn : t.trimHelpOff}
            </span>
          </div>
        </div>

        {/* Strategy Selector */}
        <div>
          <label
            htmlFor="optimization-strategy"
            className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1 flex items-center gap-1.5"
          >
            <Cpu className="w-3.5 h-3.5 text-blue-500" />
            {t.strategyLabel}
          </label>
          <select
            id="optimization-strategy"
            name="strategy"
            value={settings.strategy}
            onChange={(e) =>
              onChange({ ...settings, strategy: e.target.value as StrategyPreference })
            }
            className={`w-full px-3 py-2 rounded-lg border text-xs font-semibold outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
              darkMode
                ? 'bg-gray-700/60 border-gray-600 text-white'
                : 'bg-gray-50 border-gray-300 text-gray-900'
            }`}
          >
            {STRATEGY_KEYS.map((key) => (
              <option key={key} value={key}>
                {t.strategies[key]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
