import React from 'react';
import { InfoTooltip } from './InfoTooltip';

interface NumberFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  id: string;
  label: string;
  value: number | string;
  onChange: (rawValue: string) => void;
  unit?: string;
  tooltip?: string;
  headerAction?: React.ReactNode;
}

export const NumberField: React.FC<NumberFieldProps> = ({
  id,
  label,
  value,
  onChange,
  unit,
  tooltip,
  headerAction,
  disabled,
  className = '',
  ...props
}) => {
  return (
    <div>
      <div className="h-5 flex items-center justify-between gap-1 mb-1">
        <div className="flex items-center gap-1 min-w-0">
          <label
            htmlFor={id}
            className="text-xs leading-none font-medium text-gray-600 dark:text-gray-300 truncate"
          >
            {label}
          </label>
          {tooltip && <InfoTooltip text={tooltip} />}
        </div>
        {headerAction}
      </div>
      <div className="relative">
        <input
          id={id}
          type="number"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full px-3 py-1.5 rounded-lg border text-sm font-semibold tabular-nums outline-none transition-[border-color,box-shadow,background-color,color] ${
            unit ? 'pr-10' : ''
          } ${
            disabled
              ? 'opacity-40 bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 cursor-not-allowed text-gray-400 dark:text-gray-500'
              : 'bg-gray-50/70 border-gray-200 text-gray-900 dark:bg-gray-900/40 dark:border-gray-700 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30'
          } ${className}`}
          {...props}
        />
        {unit && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 dark:text-gray-500 select-none"
          >
            {unit}
          </span>
        )}
      </div>
    </div>
  );
};
