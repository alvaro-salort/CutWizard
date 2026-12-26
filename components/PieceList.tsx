import React, { useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  Upload,
  Download,
  RotateCw,
  Lock,
  ListPlus,
  AlertCircle,
  X,
} from 'lucide-react';
import { Piece, Language } from '../types';
import { parsePiecesCSV, exportPiecesListCSV } from '../services/csvHelper';
import { DEFAULT_PIECES } from '../services/storage';
import { TRANSLATIONS } from '../services/i18n';
import { Card, CardHeader, Button, IconButton, InlineInput } from './ui';

interface PieceListProps {
  pieces: Piece[];
  onChange: (pieces: Piece[]) => void;
  lang: Language;
  hoveredPieceId: string | null;
  onHoverPiece: (id: string | null) => void;
}

export const PieceList: React.FC<PieceListProps> = ({
  pieces,
  onChange,
  lang,
  hoveredPieceId,
  onHoverPiece,
}) => {
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const updateField = <K extends keyof Piece>(id: string, field: K, value: Piece[K]) => {
    setCsvError(null);
    onChange(
      pieces.map((p) => {
        if (p.id !== id) return p;
        return { ...p, [field]: value };
      })
    );
  };

  const addPiece = () => {
    setCsvError(null);
    setConfirmingClear(false);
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
    setCsvError(null);
    setConfirmingClear(false);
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
    setCsvError(null);
    const next = pieces.filter((p) => p.id !== id);
    if (next.length === 0) setConfirmingClear(false);
    onChange(next);
  };

  const confirmClearAll = () => {
    setCsvError(null);
    setConfirmingClear(false);
    onChange([]);
  };

  const loadExample = () => {
    setCsvError(null);
    setConfirmingClear(false);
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
          setCsvError(null);
          setConfirmingClear(false);
          onChange(parsed);
        } else {
          setCsvError(t.csvInvalidAlert);
        }
      } else {
        setCsvError(t.csvInvalidAlert);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const renderGrainButton = (p: Piece) => (
    <IconButton
      label={p.canRotate ? t.grainFreeTitle : t.grainLockedTitle}
      variant="ghost"
      onClick={() => updateField(p.id, 'canRotate', !p.canRotate)}
      className={
        p.canRotate
          ? ''
          : 'text-amber-600 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300 dark:hover:bg-amber-900/60'
      }
    >
      {p.canRotate ? (
        <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
      ) : (
        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
      )}
    </IconButton>
  );

  const renderEditActions = (p: Piece, idx: number) => (
    <>
      <IconButton
        variant="ghost-primary"
        label={`${t.duplicatePart} #${idx + 1}`}
        onClick={() => duplicatePiece(p.id)}
      >
        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
      </IconButton>
      <IconButton
        variant="ghost-danger"
        label={`${t.removePart} #${idx + 1}`}
        onClick={() => removePiece(p.id)}
      >
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
      </IconButton>
    </>
  );

  const totalParts = pieces.reduce(
    (sum, p) => sum + (p.quantity > 0 ? p.quantity : 0),
    0
  );

  return (
    <Card className="flex flex-col">
      <CardHeader
        title={t.partsList}
        meta={`${totalParts} ${totalParts === 1 ? t.partSingle : t.partsPlural}`}
        className="mb-2.5 pb-2.5"
        actions={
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
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              title={t.importCsvTitle}
            >
              <Upload className="w-3.5 h-3.5 text-blue-500" aria-hidden="true" />
              <span>{t.importCsv}</span>
            </Button>

            <IconButton
              variant="outline"
              label={t.exportCsvTitle}
              onClick={() => exportPiecesListCSV(pieces, lang)}
              disabled={pieces.length === 0}
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
            </IconButton>
          </div>
        }
      />

      {/* Inline CSV error notice */}
      {csvError && (
        <div
          role="alert"
          className="mb-2.5 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs flex items-center justify-between gap-2"
        >
          <span className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>{csvError}</span>
          </span>
          <IconButton
            variant="ghost-danger"
            label={t.dismissError}
            onClick={() => setCsvError(null)}
            className="flex-shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </IconButton>
        </div>
      )}

      {/* Desktop Column Headers */}
      <div className="hidden sm:grid grid-cols-12 gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 px-1.5 pb-1.5 border-b border-gray-100 dark:border-gray-700/70">
        <div className="col-span-4">{t.colName}</div>
        <div className="col-span-2 text-center">{t.colWidth}</div>
        <div className="col-span-2 text-center">{t.colHeight}</div>
        <div className="col-span-1 text-center">{t.colQty}</div>
        <div className="col-span-1 text-center" title={t.colGrainTitle}>
          {t.colGrain}
        </div>
        <div className="col-span-2" />
      </div>

      {/* Rows */}
      <div className="overflow-y-auto max-h-[380px] divide-y divide-gray-100 dark:divide-gray-700/60 pr-1 custom-scrollbar">
        {pieces.length === 0 ? (
          <div className="text-center py-8 px-4">
            <AlertCircle
              className="w-8 h-8 mx-auto text-gray-400 mb-2 opacity-70"
              aria-hidden="true"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
              {t.noParts}
            </p>
            <Button
              variant="subtle"
              size="sm"
              onClick={loadExample}
              className="mt-3"
            >
              <ListPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.loadExample}</span>
            </Button>
          </div>
        ) : (
          pieces.map((p, idx) => {
            const isHovered = hoveredPieceId === p.id;
            return (
              <div
                key={p.id}
                onMouseEnter={() => onHoverPiece(p.id)}
                onMouseLeave={() => onHoverPiece(null)}
                className={`grid grid-cols-12 gap-1.5 items-center py-2 px-1.5 rounded-lg transition-colors ${
                  isHovered ? 'bg-blue-50/70 dark:bg-blue-900/25' : 'hover:bg-gray-50/80 dark:hover:bg-gray-700/30'
                }`}
              >
                {/* Name */}
                <div className="col-span-8 sm:col-span-4">
                  <InlineInput
                    id={`piece-name-${p.id}`}
                    name={`piece_name_${p.id}`}
                    aria-label={`${t.colName} #${idx + 1}`}
                    type="text"
                    align="left"
                    value={p.name || ''}
                    placeholder={`#${idx + 1}`}
                    onChange={(e) => updateField(p.id, 'name', e.target.value)}
                  />
                </div>

                {/* Mobile inline actions */}
                <div className="col-span-4 flex sm:hidden justify-end items-center gap-1">
                  {renderGrainButton(p)}
                  {renderEditActions(p, idx)}
                </div>

                {/* Width */}
                <div className="col-span-4 sm:col-span-2">
                  <label
                    htmlFor={`piece-width-${p.id}`}
                    className="sm:hidden text-xs text-gray-500 dark:text-gray-400 block mb-0.5"
                  >
                    {t.colWidth}
                  </label>
                  <InlineInput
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
                    className="px-1"
                  />
                </div>

                {/* Height */}
                <div className="col-span-4 sm:col-span-2">
                  <label
                    htmlFor={`piece-height-${p.id}`}
                    className="sm:hidden text-xs text-gray-500 dark:text-gray-400 block mb-0.5"
                  >
                    {t.colHeight}
                  </label>
                  <InlineInput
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
                    className="px-1"
                  />
                </div>

                {/* Quantity */}
                <div className="col-span-4 sm:col-span-1">
                  <label
                    htmlFor={`piece-quantity-${p.id}`}
                    className="sm:hidden text-xs text-gray-500 dark:text-gray-400 block mb-0.5"
                  >
                    {t.colQty}
                  </label>
                  <InlineInput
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
                    className="px-0.5"
                  />
                </div>

                {/* Desktop Grain toggle */}
                <div className="hidden sm:flex col-span-1 justify-center">
                  {renderGrainButton(p)}
                </div>

                {/* Desktop Actions */}
                <div className="hidden sm:flex col-span-2 justify-end items-center gap-0.5">
                  {renderEditActions(p, idx)}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex flex-wrap items-center justify-between gap-2">
        {!confirmingClear ? (
          <>
            <Button variant="subtle" size="md" onClick={addPiece} className="flex-1">
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t.addPart}</span>
            </Button>

            {pieces.length > 0 && (
              <Button
                variant="ghost-danger"
                size="md"
                onClick={() => setConfirmingClear(true)}
              >
                {t.clearAll}
              </Button>
            )}
          </>
        ) : (
          <div className="w-full flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setConfirmingClear(false)}
            >
              {t.cancelAction}
            </Button>
            <Button
              variant="ghost-danger"
              size="md"
              onClick={confirmClearAll}
              className="bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.confirmClearBtn}</span>
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};
