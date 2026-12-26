import React from 'react';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'subtle'
  | 'ghost-danger';

type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  active?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow active:scale-[0.99]',
  secondary:
    'border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/60',
  subtle:
    'bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/40 dark:text-blue-300 dark:hover:bg-blue-900/60',
  'ghost-danger':
    'text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-2.5 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-3 py-2 text-xs rounded-xl gap-2',
  lg: 'px-5 py-3 text-sm rounded-2xl gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'sm',
  active = false,
  type = 'button',
  className = '',
  children,
  ...props
}) => {
  const activeClass =
    active && variant === 'secondary'
      ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-900/30 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40'
      : '';

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-medium transition-[background-color,border-color,color,box-shadow,transform] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${activeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

type IconButtonVariant = 'outline' | 'ghost' | 'ghost-primary' | 'ghost-danger';

interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'title'> {
  label: string;
  variant?: IconButtonVariant;
}

const ICON_VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  outline:
    'border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/60',
  ghost:
    'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-200/70 dark:hover:bg-gray-700',
  'ghost-primary':
    'text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30',
  'ghost-danger':
    'text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30',
};

export const IconButton: React.FC<IconButtonProps> = ({
  label,
  variant = 'ghost',
  type = 'button',
  className = '',
  children,
  ...props
}) => {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center p-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${ICON_VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
