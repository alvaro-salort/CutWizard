import React from 'react';
import {
  FileText,
  Download,
  TrendingUp,
  AlertTriangle,
  Layers,
  Sparkles,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { OptimizationResult, Language } from '../types';
import { exportOptimizationCSV } from '../services/csvHelper';
import { TRANSLATIONS, getStrategyLabel } from '../services/i18n';

interface StatsSummaryProps {
  result: OptimizationResult | null;
  darkMode: boolean;
  lang: Language;
  onExportPDF: () => void;
}

export const StatsSummary: React.FC<StatsSummaryProps> = ({
  result,
  darkMode,
  lang,
  onExportPDF,
}) => {
  const t = TRANSLATIONS[lang];

  if (!result || (result.boards.length === 0 && result.unplacedPieces.length === 0)) {
    return (
      <div
        className={`rounded-2xl shadow-sm border p-6 text-center transition-colors duration-200 ${
          darkMode
            ? 'bg-gray-800/80 border-gray-700/80 text-gray-400'
            : 'bg-white border-gray-200 text-gray-500'
        }`}
      >
        <p className="text-sm">{t.emptyStatsPrompt}</p>
      </div>
    );
  }

  const usefulOffcutsTotal = result.boards.reduce(
    (acc, b) => acc + (b.usefulOffcutsCount || 0),
    0
  );

  return (
    <div
      className={`rounded-2xl shadow-sm border p-4 sm:p-5 transition-colors duration-200 ${
        darkMode
          ? 'bg-gray-800/80 border-gray-700/80 text-gray-100'
          : 'bg-white border-gray-200 text-gray-800'
      }`}
    >
      {/* Header & Exports */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
            {t.metricsTitle}
          </h2>
          {result.strategyUsed !== 'none' && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {t.strategyApplied}: {getStrategyLabel(result.strategyUsed, lang)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 no-print self-end sm:self-auto">
          <button
            type="button"
            onClick={onExportPDF}
            disabled={result.boards.length === 0}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-200 active:scale-95 shadow-sm disabled:opacity-40"
            title={t.printPdfTitle}
          >
            <FileText className="w-3.5 h-3.5 text-red-500" />
            <span>{t.printPdf}</span>
          </button>

          <button
            type="button"
            onClick={() => exportOptimizationCSV(result, lang)}
            disabled={result.boards.length === 0}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-200 active:scale-95 shadow-sm disabled:opacity-40"
            title={t.exportLayoutCsvTitle}
          >
            <Download className="w-3.5 h-3.5 text-blue-500" />
            <span>{t.exportLayoutCsv}</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Cards (Linear Cuts card removed) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Yield */}
        <div
          className={`p-3.5 rounded-2xl border transition-all ${
            darkMode
              ? 'bg-green-950/20 border-green-800/60'
              : 'bg-green-50/70 border-green-200'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-green-700 dark:text-green-300 mb-1.5">
            <TrendingUp className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{t.kpiYield}</span>
          </div>
          <div className="text-2xl font-extrabold text-green-700 dark:text-green-400">
            {result.totalEfficiency.toFixed(1)}%
          </div>
        </div>

        {/* Waste */}
        <div
          className={`p-3.5 rounded-2xl border transition-all ${
            darkMode
              ? 'bg-amber-950/20 border-amber-800/60'
              : 'bg-amber-50/70 border-amber-200'
          }`}
        >
          <div className="flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300 mb-1.5">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{t.kpiWaste}</span>
            <span
              className="cursor-help text-amber-700/60 dark:text-amber-300/60 hover:text-amber-800 dark:hover:text-amber-200 transition-colors p-0.5 inline-flex items-center flex-shrink-0"
              title={t.kpiWasteTooltip}
              aria-label={t.kpiWasteTooltip}
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {result.totalWaste.toFixed(1)}%
          </div>
        </div>

        {/* Boards */}
        <div
          className={`p-3.5 rounded-2xl border transition-all ${
            darkMode
              ? 'bg-blue-950/20 border-blue-800/60'
              : 'bg-blue-50/70 border-blue-200'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1.5">
            <Layers className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{t.kpiBoards}</span>
          </div>
          <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
            {result.totalBoards}
          </div>
        </div>

        {/* Placed Parts */}
        <div
          className={`p-3.5 rounded-2xl border transition-all ${
            darkMode
              ? 'bg-gray-750/50 border-gray-700'
              : 'bg-gray-50/80 border-gray-200'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
            <span className="truncate">{t.kpiPlaced}</span>
          </div>
          <div className="text-2xl font-extrabold text-gray-800 dark:text-gray-100">
            {result.placedPartsCount}
            {result.placedPartsCount !== result.totalPartsCount && (
              <span className="text-xs font-semibold text-gray-400 ml-1">
                {t.kpiOf} {result.totalPartsCount}
              </span>
            )}
          </div>
        </div>

        {/* Usable Offcuts */}
        <div
          className={`col-span-2 sm:col-span-1 p-3.5 rounded-2xl border transition-all ${
            darkMode
              ? 'bg-gray-750/50 border-gray-700'
              : 'bg-gray-50/80 border-gray-200'
          }`}
        >
          <div className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-teal-500 flex-shrink-0" />
            <span className="truncate">{t.kpiOffcuts}</span>
            <span
              className="cursor-help text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-0.5 inline-flex items-center flex-shrink-0"
              title={t.kpiOffcutsTooltip}
              aria-label={t.kpiOffcutsTooltip}
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-2xl font-extrabold text-teal-600 dark:text-teal-400">
            {usefulOffcutsTotal}{' '}
            <span className="text-xs font-semibold">{t.kpiOffcutsUnit}</span>
          </div>
        </div>
      </div>

      {/* Unplaced parts alert (shown even if boards.length === 0) */}
      {result.unplacedPieces.length > 0 && (
        <div className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <strong>{result.unplacedPieces.length}</strong> {t.unplacedWarning}{' '}
            <span className="font-mono">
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
    </div>
  );
};
