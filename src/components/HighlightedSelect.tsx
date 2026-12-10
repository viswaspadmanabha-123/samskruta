import type {ReactNode} from 'react';
import {ChevronDown} from 'lucide-react';

interface HighlightedSelectProps {
  id?: string;
  label?: string;
  countHint?: string;
  ariaLabel?: string;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
  className?: string;
  selectClassName?: string;
}

export default function HighlightedSelect({
  id,
  label,
  countHint,
  ariaLabel,
  value,
  onChange,
  children,
  className = '',
  selectClassName = '',
}: HighlightedSelectProps) {
  return (
    <div className={`min-w-0 ${className}`}>
      {(label || countHint) && (
        <div className="flex items-center justify-between gap-2 mb-1 px-0.5">
          {label ? (
            <label
              htmlFor={id}
              className="text-[11px] font-medium text-[#57534E] dark:text-[#A4A097] truncate"
            >
              {label}
            </label>
          ) : (
            <span />
          )}
          {countHint && (
            <span className="text-[11px] font-semibold text-[#1E3A8A] dark:text-[#8FB0FF] tabular-nums shrink-0">
              {countHint}
            </span>
          )}
        </div>
      )}
      <div className="relative min-w-0">
        <select
          id={id}
          aria-label={ariaLabel || label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full appearance-none rounded-xl border border-[#1E3A8A]/35 dark:border-[#6B96FF]/40 bg-[#EEF2FA]/65 dark:bg-[#1A243B]/65 hover:border-[#1E3A8A]/65 dark:hover:border-[#6B96FF]/75 hover:bg-[#E5ECFA]/85 dark:hover:bg-[#1F2C48] pl-3 pr-8 py-2 text-xs sm:text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9] truncate transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] dark:focus-visible:ring-[#6B96FF] ${selectClassName}`}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="w-4 h-4 text-[#1E3A8A] dark:text-[#8FB0FF] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
        />
      </div>
    </div>
  );
}
