import React from 'react';
import { Sun, Moon, Languages } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../services/i18n';
import { Button, IconButton } from './ui';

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
    <header className="sticky top-0 z-50 px-4 sm:px-8 py-2.5 border-b backdrop-blur-md transition-colors duration-200 no-print bg-white/90 border-gray-200 text-gray-800 dark:bg-gray-900/90 dark:border-gray-800 dark:text-gray-100">
      <div className="max-w-7xl mx-auto flex justify-between items-center gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/favicon.svg"
            alt="CutWizard Logo"
            className="w-8 h-8 object-contain select-none flex-shrink-0"
          />
          <h1 className="text-base font-bold tracking-tight text-gray-900 dark:text-white leading-none">
            CutWizard
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={onToggleLang}
            title={t.langTitle}
            aria-label={t.langTitle}
          >
            <Languages className="w-4 h-4 text-blue-500" aria-hidden="true" />
            <span>{t.langLabel}</span>
          </Button>

          <IconButton
            variant="outline"
            label={darkMode ? t.lightMode : t.darkMode}
            onClick={onToggleDarkMode}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" aria-hidden="true" />
            )}
          </IconButton>
        </div>
      </div>
    </header>
  );
};
