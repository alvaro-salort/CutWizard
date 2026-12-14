import React, { useRef } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  Upload,
  Download,
  RotateCw,
  Lock,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { Piece, Language } from '../types';
import { parsePiecesCSV, exportPiecesListCSV } from '../services/csvHelper';
import { DEFAULT_PIECES } from '../services/storage';
import { TRANSLATIONS } from '../services/i18n';

interface PieceListProps {
  pieces: Piece[];
  onChange: (pieces: Piece[]) => void;
  darkMode: boolean;
  lang: Language;
  hoveredPieceId: string | null;
  onHoverPiece: (id: string | null) => void;
}

export const PieceList: React.FC<PieceListProps> = ({
  pieces,
  onChange,
  darkMode,
  lang,
  hoveredPieceId,
  onHoverPiece,
}) => {
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateField = <K extends keyof Piece>(id: string, field: K, value: Piece[K]) => {
    onChange(
      pieces.map((p) => {
        if (p.id !== id) return p;
        return { ...p, [field]: value };
      })
    );
  };

  const addPiece = () => {
    const newId = `piece-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const prefix = lang === 'en' ? 'Part' : 'Pieza';
    onChange([
      ...pieces,
      {
        id: newId,
        name: `${prefix} #${pieces.length + 1}`,
        width: 400,
        height: 600,
        quantity: 1,
        canRotate: true,
      },
    ]);
  };

  const duplicatePiece = (id: string) => {
    const item = pieces.find((p) => p.id === id);
    if (!item) return;
    const newId = `piece-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const suffix = lang === 'en' ? 'copy' : 'copia';
    onChange([
      ...pieces,
      {
        ...item,
        id: newId,
        name: `${item.name || (lang === 'en' ? 'Part' : 'Pieza')} (${suffix})`,
      },
    ]);
  };

  const removePiece = (id: string) => {
    onChange(pieces.filter((p) => p.id !== id));
  };

  const clearAll = () => {
    if (window.confirm(t.confirmClear)) {
      onChange([]);
    }
  };

  const loadExample = () => {
    onChange(DEFAULT_PIECES);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const parsed = parsePiecesCSV(content);
        if (parsed.length > 0) {
          onChange(parsed);
        } else {
          alert(t.csvInvalidAlert);
        }
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className={`rounded-2xl shadow-sm border p-4 sm:p-5 flex flex-col transition-colors duration-200 ${
        darkMode
          ? 'bg-gray-800/80 border-gray-700/80 text-gray-100'
          : 'bg-white border-gray-200 text-gray-800'
      }`}
    >
      {/* Header and File Actions */}
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {t.partsList} ({pieces.length} {t.rows})
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            id="csv-upload-input"
            name="csvUploadInput"
            aria-label={t.importCsvTitle}
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv,.txt"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title={t.importCsvTitle}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors text-gray-700 dark:text-gray-300"
          >
            <Upload className="w-3.5 h-3.5 text-blue-500" />
            <span>{t.importCsv}</span>
          </button>

          <button
            type="button"
            onClick={() => exportPiecesListCSV(pieces, lang)}
            disabled={pieces.length === 0}
            title={t.exportCsvTitle}
            aria-label={t.exportCsvTitle}
            className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors text-gray-700 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5 text-emerald-500" />
          </button>
        </div>
      </div>

      {/* Desktop Column Headers */}
      <div className="hidden sm:grid grid-cols-12 gap-2 text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 px-2 py-1.5 mb-1">
        <div className="col-span-4">{t.colName}</div>
        <div className="col-span-2 text-center">{t.colWidth}</div>
        <div className="col-span-2 text-center">{t.colHeight}</div>
        <div className="col-span-1 text-center">{t.colQty}</div>
        <div className="col-span-1 text-center" title={t.colGrainTitle}>
          {t.colGrain}
        </div>
        <div className="col-span-2 text-right pr-2">{t.colActions}</div>
      </div>

      {/* Rows */}
      <div className="overflow-y-auto max-h-[380px] space-y-2 sm:space-y-1.5 pr-1 custom-scrollbar">
        {pieces.length === 0 ? (
          <div className="text-center py-8 px-4 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
            <AlertCircle className="w-8 h-8 mx-auto text-gray-400 mb-2 opacity-60" />
            <p className="text-xs text-gray-500 dark:text-gray-400">{t.noParts}</p>
            <button
              type="button"
              onClick={loadExample}
              className="mt-3 text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" /> {t.loadExample}
            </button>
          </div>
        ) : (
          pieces.map((p, idx) => {
            const isHovered = hoveredPieceId === p.id;
            return (
              <div
                key={p.id}
                onMouseEnter={() => onHoverPiece(p.id)}
                onMouseLeave={() => onHoverPiece(null)}
                className={`grid grid-cols-12 gap-2 items-center p-2.5 sm:p-2 rounded-xl transition-all border ${
                  isHovered
                    ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-900/30 ring-1 ring-blue-500'
                    : darkMode
                    ? 'bg-gray-750/70 border-gray-700/60 hover:bg-gray-700/80'
                    : 'bg-gray-50/80 border-gray-200/80 hover:bg-gray-100/90'
                }`}
              >
                {/* Name */}
                <div className="col-span-8 sm:col-span-4">
                  <input
                    id={`piece-name-${p.id}`}
                    name={`piece_name_${p.id}`}
                    aria-label={`${t.colName} #${idx + 1}`}
                    type="text"
                    value={p.name || ''}
                    placeholder={`#${idx + 1}`}
                    onChange={(e) => updateField(p.id, 'name', e.target.value)}
                    className="w-full text-xs font-semibold sm:font-medium px-2 py-1 rounded bg-transparent border-0 border-b border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-blue-500 focus:bg-white/10 outline-none transition-colors"
                  />
                </div>

                {/* Mobile inline actions */}
                <div className="col-span-4 flex sm:hidden justify-end items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateField(p.id, 'canRotate', !p.canRotate)}
                    title={p.canRotate ? t.grainFreeTitle : t.grainLockedTitle}
                    aria-label={p.canRotate ? t.grainFreeTitle : t.grainLockedTitle}
                    className={`p-1.5 rounded-lg text-xs transition-all ${
                      p.canRotate
                        ? 'text-gray-400 hover:text-gray-600 dark:text-gray-400'
                        : 'text-amber-600 bg-amber-100 dark:bg-amber-900/60 dark:text-amber-300 ring-1 ring-amber-400/50'
                    }`}
                  >
                    {p.canRotate ? (
                      <RotateCw className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicatePiece(p.id)}
                    aria-label={`${t.duplicatePart} #${idx + 1}`}
                    className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removePiece(p.id)}
                    aria-label={`${t.removePart} #${idx + 1}`}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Width */}
                <div className="col-span-4 sm:col-span-2">
                  <span className="sm:hidden text-[10px] text-gray-400 block mb-0.5">
                    {t.colWidth}
                  </span>
                  <input
                    id={`piece-width-${p.id}`}
                    name={`piece_width_${p.id}`}
                    aria-label={`${t.colWidth} #${idx + 1}`}
                    type="number"
                    min="1"
                    value={p.width || ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                      updateField(p.id, 'width', val);
                    }}
                    className="w-full text-xs font-bold text-center px-1 py-1 rounded bg-transparent border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    placeholder="W"
                  />
                </div>

                {/* Height */}
                <div className="col-span-4 sm:col-span-2">
                  <span className="sm:hidden text-[10px] text-gray-400 block mb-0.5">
                    {t.colHeight}
                  </span>
                  <input
                    id={`piece-height-${p.id}`}
                    name={`piece_height_${p.id}`}
                    aria-label={`${t.colHeight} #${idx + 1}`}
                    type="number"
                    min="1"
                    value={p.height || ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                      updateField(p.id, 'height', val);
                    }}
                    className="w-full text-xs font-bold text-center px-1 py-1 rounded bg-transparent border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    placeholder="H"
                  />
                </div>

                {/* Quantity */}
                <div className="col-span-4 sm:col-span-1">
                  <span className="sm:hidden text-[10px] text-gray-400 block mb-0.5">
                    {t.colQty}
                  </span>
                  <input
                    id={`piece-quantity-${p.id}`}
                    name={`piece_quantity_${p.id}`}
                    aria-label={`${t.colQty} #${idx + 1}`}
                    type="number"
                    min="1"
                    max="999"
                    value={p.quantity || ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                      updateField(p.id, 'quantity', val);
                    }}
                    onBlur={() => {
                      if (p.quantity < 1) updateField(p.id, 'quantity', 1);
                    }}
                    className="w-full text-xs font-bold text-center px-0.5 py-1 rounded bg-transparent border border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>

                {/* Desktop Grain toggle */}
                <div className="hidden sm:flex col-span-1 justify-center">
                  <button
                    type="button"
                    onClick={() => updateField(p.id, 'canRotate', !p.canRotate)}
                    aria-label={p.canRotate ? t.grainFreeTitle : t.grainLockedTitle}
                    title={p.canRotate ? t.grainFreeTitle : t.grainLockedTitle}
                    className={`p-1.5 rounded-lg text-xs transition-all ${
                      p.canRotate
                        ? 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        : 'text-amber-600 bg-amber-100 dark:bg-amber-900/60 dark:text-amber-300 ring-1 ring-amber-400/50'
                    }`}
                  >
                    {p.canRotate ? (
                      <RotateCw className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Desktop Actions */}
                <div className="hidden sm:flex col-span-2 justify-end items-center gap-1">
                  <button
                    type="button"
                    onClick={() => duplicatePiece(p.id)}
                    aria-label={`${t.duplicatePart} #${idx + 1}`}
                    title={t.duplicatePart}
                    className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removePiece(p.id)}
                    aria-label={`${t.removePart} #${idx + 1}`}
                    title={t.removePart}
                    className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={addPiece}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/40 dark:text-blue-300 dark:hover:bg-blue-900/60 transition-colors"
        >
          <Plus className="w-4 h-4" /> {t.addPart}
        </button>

        {pieces.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="px-3 py-2 text-xs font-medium text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
            title={t.clearAll}
          >
            {t.clearAll}
          </button>
        )}
      </div>
    </div>
  );
};
