import React from 'react';

interface InlineInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  align?: 'left' | 'center';
}

export const InlineInput: React.FC<InlineInputProps> = ({
  align = 'center',
  className = '',
  ...props
}) => {
  const alignClass = align === 'left' ? 'text-left font-medium' : 'text-center font-semibold tabular-nums';

  return (
    <input
      className={`w-full text-xs ${alignClass} px-1.5 py-1 rounded bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-gray-700 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none transition-colors ${className}`}
      {...props}
    />
  );
};
