import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`rounded-2xl shadow-sm border border-gray-200 bg-white text-gray-800 dark:bg-gray-800/80 dark:border-gray-700/80 dark:text-gray-100 p-4 sm:p-5 transition-colors duration-200 ${className}`}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps {
  title: string;
  as?: 'h2' | 'h3';
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  as = 'h2',
  meta,
  actions,
  className = '',
}) => {
  const Heading = as;
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700 ${className}`}
    >
      <div className="flex flex-wrap items-baseline gap-2.5 min-w-0">
        <Heading className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {title}
        </Heading>
        {meta && (
          <span className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
            {meta}
          </span>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
};
