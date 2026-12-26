import React, { useId, useState, useRef, useEffect } from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTooltipProps {
  text: string;
  className?: string;
}

type HorizontalAlign = 'center' | 'left' | 'right';

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ text, className = '' }) => {
  const [open, setOpen] = useState(false);
  const [placeBelow, setPlaceBelow] = useState(false);
  const [align, setAlign] = useState<HorizontalAlign>('center');
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);

  const updatePosition = () => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPlaceBelow(rect.top < 110);
    if (rect.left < 130) {
      setAlign('left');
    } else if (window.innerWidth - rect.right < 130) {
      setAlign('right');
    } else {
      setAlign('center');
    }
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handlePointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const horizontalClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2';

  const verticalClass = placeBelow ? 'top-full mt-1.5' : 'bottom-full mb-1.5';

  return (
    <span
      ref={wrapperRef}
      className={`relative inline-flex items-center justify-center flex-shrink-0 leading-none ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!wrapperRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-label={text}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onFocus={() => setOpen(true)}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="inline-flex items-center justify-center p-0.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors cursor-help"
      >
        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`absolute z-30 w-56 px-2.5 py-2 rounded-lg text-xs leading-snug font-normal normal-case tracking-normal text-left text-white bg-gray-900 dark:bg-gray-700 shadow-lg pointer-events-none ${verticalClass} ${horizontalClass}`}
        >
          {text}
        </span>
      )}
    </span>
  );
};
