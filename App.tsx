import React, { useState, useEffect } from 'react';
import { Axe } from 'lucide-react';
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
import { Card } from './components/ui';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState<boolean>(() => loadStoredDarkMode());
  const [lang, setLang] = useState<Language>(() => loadStoredLanguage());
  const [settings, setSettings] = useState<Settings>(() => ({
    ...loadStoredSettings(),
    strategy: 'auto',
  }));
  const [pieces, setPieces] = useState<Piece[]>(() => loadStoredPieces());

  const [result, setResult] = useState<OptimizationResult>(() =>
    optimizeCuts(loadStoredPieces(), { ...loadStoredSettings(), strategy: 'auto' })
  );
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

  // Live automatic optimization whenever settings or parts change (debounced for typing smoothness)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setResult(optimizeCuts(pieces, { ...settings, strategy: 'auto' }));
    }, 100);
    return () => window.clearTimeout(timer);
  }, [pieces, settings]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const toggleLang = () => setLang((prev) => (prev === 'es' ? 'en' : 'es'));

  const handleSettingsChange = (newSettings: Settings) => {
    const normalized = { ...newSettings, strategy: 'auto' as const };
    setSettings(normalized);
    saveStoredSettings(normalized);
  };

  const handlePiecesChange = (newPieces: Piece[]) => {
    setPieces(newPieces);
    saveStoredPieces(newPieces);
  };

  const handleExportPDF = () => {
    window.print();
  };

  const lockedPieceIds = React.useMemo(
    () => new Set(pieces.filter((p) => !p.canRotate).map((p) => p.id)),
    [pieces]
  );

  return (
    <div className="min-h-screen transition-colors duration-200 bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100">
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
            <h1 className="text-2xl font-bold tracking-tight">{t.printTitle}</h1>
            <p className="text-sm text-gray-600">
              {t.printDate}:{' '}
              {new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', {
                dateStyle: 'full',
              })}
            </p>
          </div>
          <div className="text-right text-xs tabular-nums text-gray-700 space-y-0.5">
            <div>
              {t.printBoard}: {settings.boardWidth} × {settings.boardHeight} mm
            </div>
            <div className="flex items-center justify-end gap-3">
              <span>
                {t.printKerf}: {settings.kerf} mm
              </span>
              <span>
                {t.printTrim}:{' '}
                {settings.enableTrimMargin ? `${settings.trimMargin} mm` : t.printTrimNone}
              </span>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto p-3.5 sm:p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 print:block">
        {/* Left Column: Board Parameters & Cut List */}
        <div className="lg:col-span-5 space-y-5 no-print">
          <SettingsPanel
            settings={settings}
            onChange={handleSettingsChange}
            lang={lang}
          />

          <PieceList
            pieces={pieces}
            onChange={handlePiecesChange}
            lang={lang}
            hoveredPieceId={hoveredPieceId}
            onHoverPiece={setHoveredPieceId}
          />
        </div>

        {/* Right Column: Yield Summary & Cutting Layouts */}
        <div className="lg:col-span-7 space-y-5 print:w-full">
          <StatsSummary
            result={result}
            lang={lang}
            onExportPDF={handleExportPDF}
          />

          <section aria-label={t.layoutsTitle} className="space-y-4">
            {result.boards.length > 0 ? (
              <div className="space-y-5">
                {result.boards.map((board) => (
                  <Visualizer
                    key={board.id}
                    board={board}
                    darkMode={darkMode}
                    lang={lang}
                    hoveredPieceId={hoveredPieceId}
                    onHoverPiece={setHoveredPieceId}
                    lockedPieceIds={lockedPieceIds}
                  />
                ))}
              </div>
            ) : (
              <Card className="py-12 text-center">
                <Axe className="w-10 h-10 mx-auto mb-3 text-gray-400" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1">
                  {t.emptyLayoutTitle}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                  {t.emptyLayoutBody}
                </p>
              </Card>
            )}
          </section>
        </div>
      </main>

      <footer className="print-only hidden text-center p-6 text-xs text-gray-500 border-t border-gray-300 mt-8">
        {t.printFooter}
      </footer>
    </div>
  );
};

export default App;