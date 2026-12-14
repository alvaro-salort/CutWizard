import React, { useState, useEffect } from 'react';
import { Axe, Calculator, Layers } from 'lucide-react';
import { Piece, Settings, OptimizationResult, Language } from './types';
import { optimizeCuts } from './services/optimizer';
import {
  loadStoredPieces,
  saveStoredPieces,
  loadStoredSettings,
  saveStoredSettings,
  loadStoredDarkMode,
  saveStoredDarkMode,
  loadStoredLanguage,
  saveStoredLanguage,
} from './services/storage';
import { TRANSLATIONS } from './services/i18n';

import { Navbar } from './components/Navbar';
import { SettingsPanel } from './components/SettingsPanel';
import { PieceList } from './components/PieceList';
import { StatsSummary } from './components/StatsSummary';
import { Visualizer } from './components/Visualizer';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState<boolean>(() => loadStoredDarkMode());
  const [lang, setLang] = useState<Language>(() => loadStoredLanguage());
  const [settings, setSettings] = useState<Settings>(() => loadStoredSettings());
  const [pieces, setPieces] = useState<Piece[]>(() => loadStoredPieces());

  // Initial optimization runs once on mount; further recalculations are triggered manually
  const [result, setResult] = useState<OptimizationResult | null>(() =>
    optimizeCuts(loadStoredPieces(), loadStoredSettings())
  );
  const [hasPendingChanges, setHasPendingChanges] = useState<boolean>(false);
  const [hoveredPieceId, setHoveredPieceId] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveStoredDarkMode(darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = lang;
    saveStoredLanguage(lang);
  }, [lang]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const toggleLang = () => setLang((prev) => (prev === 'es' ? 'en' : 'es'));

  const handleSettingsChange = (newSettings: Settings) => {
    setSettings(newSettings);
    saveStoredSettings(newSettings);
    setHasPendingChanges(true);
  };

  const handlePiecesChange = (newPieces: Piece[]) => {
    setPieces(newPieces);
    saveStoredPieces(newPieces);
    setHasPendingChanges(true);
  };

  const handleOptimize = () => {
    const outcome = optimizeCuts(pieces, settings);
    setResult(outcome);
    setHasPendingChanges(false);
  };

  const handleExportPDF = () => {
    window.print();
  };

  const boardsCount = result?.boards.length || 0;

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        darkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-100 text-gray-800'
      }`}
    >
      <Navbar
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        lang={lang}
        onToggleLang={toggleLang}
      />

      {/* Print-only Technical Header */}
      <div className="hidden print:block p-6 border-b border-gray-800 mb-6 text-black">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tight">{t.printTitle}</h1>
            <p className="text-sm text-gray-600">
              {t.printDate}:{' '}
              {new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', {
                dateStyle: 'full',
              })}
            </p>
          </div>
          <div className="text-right text-xs font-mono text-gray-700">
            <div>
              {t.printBoard}: {settings.boardWidth} × {settings.boardHeight} mm
            </div>
            <div>
              {t.printKerf}: {settings.kerf} mm | {t.printTrim}:{' '}
              {settings.enableTrimMargin ? `${settings.trimMargin} mm` : t.printTrimNone}
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto p-3.5 sm:p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 print:block">
        {/* Left Column: Inputs & Manual Optimize Trigger */}
        <div className="lg:col-span-5 space-y-5 no-print">
          <SettingsPanel
            settings={settings}
            onChange={handleSettingsChange}
            darkMode={darkMode}
            lang={lang}
          />

          <PieceList
            pieces={pieces}
            onChange={handlePiecesChange}
            darkMode={darkMode}
            lang={lang}
            hoveredPieceId={hoveredPieceId}
            onHoverPiece={setHoveredPieceId}
          />

          <div className="space-y-2">
            {hasPendingChanges && (
              <p className="text-xs text-center font-medium text-amber-600 dark:text-amber-400">
                {t.pendingChangesHint}
              </p>
            )}
            <button
              type="button"
              onClick={handleOptimize}
              className={`w-full font-bold py-3.5 px-5 rounded-2xl shadow-md hover:shadow-lg transition-all transform active:scale-[0.99] flex items-center justify-center gap-2.5 text-sm ${
                hasPendingChanges
                  ? 'bg-amber-500 hover:bg-amber-600 text-white ring-2 ring-amber-300 dark:ring-amber-700'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <Calculator className="w-5 h-5" />
              <span>{hasPendingChanges ? t.optimizePendingBtn : t.optimizeBtn}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Stats & Cutting Layouts */}
        <div className="lg:col-span-7 space-y-5 print:w-full">
          <StatsSummary
            result={result}
            darkMode={darkMode}
            lang={lang}
            onExportPDF={handleExportPDF}
          />

          <div
            className={`rounded-2xl shadow-sm border p-4 sm:p-5 transition-colors duration-200 print:shadow-none print:border-0 print:p-0 ${
              darkMode
                ? 'bg-gray-800/80 border-gray-700/80'
                : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100 dark:border-gray-700 no-print">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-500" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {t.layoutsTitle} ({boardsCount}{' '}
                  {boardsCount === 1 ? t.boardSingle : t.boardsUnit})
                </h2>
              </div>
              <span className="text-[11px] text-gray-400 hidden sm:inline">
                {t.panHint}
              </span>
            </div>

            {result && result.boards.length > 0 ? (
              <div className="space-y-5">
                {result.boards.map((board) => (
                  <Visualizer
                    key={board.id}
                    board={board}
                    darkMode={darkMode}
                    lang={lang}
                    hoveredPieceId={hoveredPieceId}
                    onHoverPiece={setHoveredPieceId}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl p-6 text-center">
                <Axe className="w-12 h-12 mb-3 opacity-40 text-blue-500" />
                <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">
                  {t.emptyLayoutTitle}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm">
                  {t.emptyLayoutBody}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="print-only hidden text-center p-6 text-xs text-gray-500 border-t border-gray-300 mt-8">
        {t.printFooter}
      </footer>
    </div>
  );
};

export default App;