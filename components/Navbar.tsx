import React from 'react';
import { Sun, Moon, Languages } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../services/i18n';

interface NavbarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  lang: Language;
  onToggleLang: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  onToggleDarkMode,
  lang,
  onToggleLang,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <header
      className={`sticky top-0 z-50 px-4 sm:px-8 py-3 border-b backdrop-blur-md transition-colors duration-200 no-print ${
        darkMode
          ? 'bg-gray-900/90 border-gray-800 text-gray-100'
          : 'bg-white/90 border-gray-200 text-gray-800'
      }`}
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/favicon.svg"
            alt="CutWizard Logo"
            className="w-10 h-10 object-contain select-none flex-shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white leading-tight">
              CutWizard
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block truncate">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            title={t.langTitle}
            aria-label={t.langTitle}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all hover:bg-gray-100 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700"
          >
            <Languages className="w-4 h-4 text-blue-500" />
            <span>{t.langLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={t.toggleTheme}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all hover:bg-gray-100 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">{t.lightMode}</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span className="hidden sm:inline">{t.darkMode}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
