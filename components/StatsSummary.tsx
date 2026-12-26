import React from 'react';
import { FileText, Download, AlertTriangle } from 'lucide-react';
import { OptimizationResult, Language } from '../types';
import { exportOptimizationCSV } from '../services/csvHelper';
import { TRANSLATIONS } from '../services/i18n';
import { Card, Button, IconButton, InfoTooltip } from './ui';

interface StatsSummaryProps {
  result: OptimizationResult | null;
  lang: Language;
  onExportPDF: () => void;
}

export const StatsSummary: React.FC<StatsSummaryProps> = ({
  result,
  lang,
  onExportPDF,
}) => {
  const t = TRANSLATIONS[lang];

  if (!result || (result.boards.length === 0 && result.unplacedPieces.length === 0)) {
    return (
      <Card className="p-5 text-center text-gray-500 dark:text-gray-400">
        <p className="text-sm">{t.emptyStatsPrompt}</p>
      </Card>
    );
  }

  const usefulOffcutsTotal = result.boards.reduce(
    (acc, b) => acc + (b.usefulOffcutsCount || 0),
    0
  );

  const yieldTooltip = `${t.kpiWasteLabel}: ${result.totalWaste.toFixed(1)}%. ${t.kpiYieldTooltip}`;

  return (
    <Card className="p-3.5 sm:p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* 4 Pixel-Aligned Metrics */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-start gap-x-6 gap-y-5 sm:gap-x-7 sm:gap-y-3 flex-1">
          <div>
            <div className="min-h-[20px] flex items-center gap-1.5 text-xs leading-tight text-gray-500 dark:text-gray-400 whitespace-nowrap">
              <span>{t.kpiYield}</span>
              <InfoTooltip text={yieldTooltip} />
            </div>
            <div className="mt-1.5 text-xl leading-none font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {result.totalEfficiency.toFixed(1)}%
            </div>
          </div>

          <div>
            <div className="min-h-[20px] flex items-center text-xs leading-tight text-gray-500 dark:text-gray-400 whitespace-nowrap">
              {t.kpiBoards}
            </div>
            <div className="mt-1.5 text-xl leading-none font-bold tabular-nums text-gray-900 dark:text-gray-100">
              {result.totalBoards}
            </div>
          </div>

          <div>
            <div className="min-h-[20px] flex items-center text-xs leading-tight text-gray-500 dark:text-gray-400 whitespace-nowrap">
              {t.kpiPlaced}
            </div>
            <div className="mt-1.5 text-xl leading-none font-bold tabular-nums text-gray-900 dark:text-gray-100">
              {result.placedPartsCount}
              {result.placedPartsCount !== result.totalPartsCount && (
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 ml-1">
                  {t.kpiOf} {result.totalPartsCount}
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="min-h-[20px] flex items-center gap-1.5 text-xs leading-tight text-gray-500 dark:text-gray-400 whitespace-nowrap">
              <span>{t.kpiOffcuts}</span>
              <InfoTooltip text={t.kpiOffcutsTooltip} />
            </div>
            <div className="mt-1.5 text-xl leading-none font-bold tabular-nums text-gray-900 dark:text-gray-100">
              {usefulOffcutsTotal}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="no-print w-full sm:w-auto pt-3 border-t border-gray-100 dark:border-gray-700 sm:pt-0 sm:border-t-0 flex items-center gap-2 flex-shrink-0">
          <Button
            variant="primary"
            size="sm"
            onClick={onExportPDF}
            disabled={result.boards.length === 0}
            title={t.printPdfTitle}
            className="flex-1 sm:flex-initial"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.printPdf}</span>
          </Button>

          <IconButton
            variant="outline"
            label={t.exportLayoutCsvTitle}
            onClick={() => exportOptimizationCSV(result, lang)}
            disabled={result.boards.length === 0}
          >
            <Download className="w-4 h-4 text-blue-500" aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      {/* Unplaced parts alert (exception) */}
      {result.unplacedPieces.length > 0 && (
        <div
          role="alert"
          className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <strong>{result.unplacedPieces.length}</strong> {t.unplacedWarning}{' '}
            <span className="tabular-nums font-medium">
              {result.unplacedPieces
                .slice(0, 4)
                .map((p) => `${p.name || p.id} (${p.width}×${p.height})`)
                .join(', ')}
              {result.unplacedPieces.length > 4
                ? ` (+${result.unplacedPieces.length - 4})`
                : ''}
            </span>
          </div>
        </div>
      )}
    </Card>
  );
};
