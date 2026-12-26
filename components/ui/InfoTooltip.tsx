import React from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTooltipProps {
  text: string;
  className?: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ text, className = '' }) => {
  return (
    <span
      className={`cursor-help text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors inline-flex items-center justify-center flex-shrink-0 leading-none ${className}`}
      title={text}
      aria-label={text}
    >
      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
    </span>
  );
};
