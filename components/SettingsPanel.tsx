import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Settings, BoardPreset, Language, StockSheet } from '../types';
import { TRANSLATIONS } from '../services/i18n';
import { Card, CardHeader, NumberField, Button, IconButton, InfoTooltip } from './ui';

interface SettingsPanelProps {
  settings: Settings;
  onChange: (newSettings: Settings) => void;
  lang: Language;
}

export const BOARD_PRESETS: BoardPreset[] = [
  {
    id: 'melamina-std-1',
    nameEs: 'Melamina estándar',
    nameEn: 'Standard melamine',
    width: 2750,
    height: 1830,
    description: '2750 × 1830 mm',
  },
  {
    id: 'mdf-std',
    nameEs: 'Placa comercial',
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
    nameEs: 'Placa compacta',
    nameEn: 'Compact sheet',
    width: 2140,
    height: 1600,
    description: '2140 × 1600 mm',
  },
  {
    id: 'cuadrada',
    nameEs: 'Placa cuadrada',
    nameEn: 'Square sheet',
    width: 1830,
    height: 1830,
    description: '1830 × 1830 mm',
  },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onChange,
  lang,
}) => {
  const t = TRANSLATIONS[lang];
  const extraStocks = settings.extraStocks || [];

  const matchedPreset = BOARD_PRESETS.find(
    (p) => p.width === settings.boardWidth && p.height === settings.boardHeight
  );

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

  const handlePresetSelect = (presetId: string) => {
    const preset = BOARD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChange({
      ...settings,
      boardWidth: preset.width,
      boardHeight: preset.height,
    });
  };

  const addExtraStock = () => {
    const newStock: StockSheet = {
      id: `stock-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      width: 1200,
      height: 600,
      quantity: 1,
    };
    onChange({
      ...settings,
      extraStocks: [...extraStocks, newStock],
    });
  };

  const updateExtraStock = (
    id: string,
    field: 'width' | 'height' | 'quantity',
    rawValue: string
  ) => {
    const parsed = rawValue === '' ? 0 : Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    const val = Math.max(0, Math.round(parsed));
    onChange({
      ...settings,
      extraStocks: extraStocks.map((s) => (s.id === id ? { ...s, [field]: val } : s)),
    });
  };

  const clampExtraStock = (id: string, field: 'width' | 'height' | 'quantity', minVal: number) => {
    onChange({
      ...settings,
      extraStocks: extraStocks.map((s) =>
        s.id === id && s[field] < minVal ? { ...s, [field]: minVal } : s
      ),
    });
  };

  const removeExtraStock = (id: string) => {
    onChange({
      ...settings,
      extraStocks: extraStocks.filter((s) => s.id !== id),
    });
  };

  return (
    <Card>
      <CardHeader title={t.boardParams} className="mb-3 pb-2.5" />

      <div className="space-y-3">
        <div>
          <label
            htmlFor="board-preset-select"
            className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1 block"
          >
            {t.boardPresetLabel}
          </label>
          <select
            id="board-preset-select"
            value={matchedPreset ? matchedPreset.id : 'custom'}
            onChange={(e) => handlePresetSelect(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border text-xs font-medium outline-none transition-all bg-gray-50/70 border-gray-200 text-gray-900 dark:bg-gray-900/40 dark:border-gray-700 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
          >
            {BOARD_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {lang === 'en' ? preset.nameEn : preset.nameEs} ({preset.description})
              </option>
            ))}
            {!matchedPreset && <option value="custom">{t.customPreset}</option>}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id="board-width"
            name="boardWidth"
            label={t.boardWidth}
            unit="mm"
            min={100}
            step={1}
            value={settings.boardWidth || ''}
            onChange={(val) => handleNumericChange('boardWidth', val)}
            onBlur={() => handleBlurClamp('boardWidth', 100)}
          />
          <NumberField
            id="board-height"
            name="boardHeight"
            label={t.boardHeight}
            unit="mm"
            min={100}
            step={1}
            value={settings.boardHeight || ''}
            onChange={(val) => handleNumericChange('boardHeight', val)}
            onBlur={() => handleBlurClamp('boardHeight', 100)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id="board-kerf"
            name="kerf"
            label={t.kerfLabel}
            unit="mm"
            tooltip={t.kerfHelp}
            min={0}
            max={20}
            step={0.5}
            value={settings.kerf}
            onChange={(val) => handleNumericChange('kerf', val)}
          />

          <NumberField
            id="board-trim-margin"
            name="trimMargin"
            label={t.trimLabel}
            unit="mm"
            tooltip={t.trimHelp}
            min={0}
            max={100}
            step={1}
            disabled={!settings.enableTrimMargin}
            value={settings.trimMargin}
            onChange={(val) => handleNumericChange('trimMargin', val)}
            headerAction={
              <input
                type="checkbox"
                id="enable-trim-margin"
                name="enableTrimMargin"
                aria-label={t.trimToggleLabel}
                title={t.trimToggleLabel}
                checked={!!settings.enableTrimMargin}
                onChange={(e) => onChange({ ...settings, enableTrimMargin: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer flex-shrink-0"
              />
            }
          />
        </div>

        {/* Mixed Stock: Optional extra sheets / leftover offcuts */}
        <div className="pt-2 border-t border-gray-100 dark:border-gray-700">
          {extraStocks.length === 0 ? (
            <Button
              variant="subtle"
              size="sm"
              onClick={addExtraStock}
              className="w-full"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.addExtraStock}</span>
            </Button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300">
                  <span>{t.extraStockTitle}</span>
                  <InfoTooltip text={t.extraStockHelp} />
                </div>
                <Button variant="subtle" size="sm" onClick={addExtraStock}>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.addMoreStock}</span>
                </Button>
              </div>

              <div className="grid grid-cols-12 gap-1.5 text-[11px] font-medium text-gray-400 dark:text-gray-500 px-1">
                <div className="col-span-4 text-center">{t.boardWidth} (mm)</div>
                <div className="col-span-4 text-center">{t.boardHeight} (mm)</div>
                <div className="col-span-2 text-center">{t.colQty}</div>
                <div className="col-span-2" />
              </div>

              <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {extraStocks.map((stock, idx) => (
                  <div
                    key={stock.id}
                    className="grid grid-cols-12 gap-1.5 items-center py-1.5 px-1"
                  >
                    <div className="col-span-4">
                      <input
                        id={`extra-stock-width-${stock.id}`}
                        aria-label={`${t.extraStockTitle} ${t.boardWidth} #${idx + 1}`}
                        type="number"
                        min={50}
                        value={stock.width || ''}
                        onChange={(e) => updateExtraStock(stock.id, 'width', e.target.value)}
                        onBlur={() => clampExtraStock(stock.id, 'width', 50)}
                        className="w-full text-xs font-semibold tabular-nums text-center px-1.5 py-1 rounded bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-700 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none transition-colors"
                      />
                    </div>
                    <div className="col-span-4">
                      <input
                        id={`extra-stock-height-${stock.id}`}
                        aria-label={`${t.extraStockTitle} ${t.boardHeight} #${idx + 1}`}
                        type="number"
                        min={50}
                        value={stock.height || ''}
                        onChange={(e) => updateExtraStock(stock.id, 'height', e.target.value)}
                        onBlur={() => clampExtraStock(stock.id, 'height', 50)}
                        className="w-full text-xs font-semibold tabular-nums text-center px-1.5 py-1 rounded bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-700 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none transition-colors"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        id={`extra-stock-qty-${stock.id}`}
                        aria-label={`${t.extraStockTitle} ${t.colQty} #${idx + 1}`}
                        type="number"
                        min={1}
                        max={999}
                        value={stock.quantity || ''}
                        onChange={(e) => updateExtraStock(stock.id, 'quantity', e.target.value)}
                        onBlur={() => clampExtraStock(stock.id, 'quantity', 1)}
                        className="w-full text-xs font-semibold tabular-nums text-center px-1 py-1 rounded bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-700 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none transition-colors"
                      />
                    </div>
                    <div className="col-span-2 flex justify-end">
                      <IconButton
                        variant="ghost-danger"
                        label={`${t.removeExtraStock} #${idx + 1}`}
                        onClick={() => removeExtraStock(stock.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </IconButton>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
