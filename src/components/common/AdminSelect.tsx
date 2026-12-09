import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface AdminSelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

interface AdminSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly (string | AdminSelectOption)[];
  placeholder?: string;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
}

export const AdminSelect: React.FC<AdminSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  ariaLabel,
  size = 'md',
  disabled = false,
  className = '',
  buttonClassName = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedOptions: AdminSelectOption[] = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  const selectedOption = normalizedOptions.find((o) => o.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const idx = normalizedOptions.findIndex((o) => o.value === value);
      setHighlightedIndex(idx >= 0 ? idx : 0);
    }
  }, [isOpen, value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % normalizedOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + normalizedOptions.length) % normalizedOptions.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHighlightedIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHighlightedIndex(normalizedOptions.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (highlightedIndex >= 0 && normalizedOptions[highlightedIndex]) {
        onChange(normalizedOptions[highlightedIndex].value);
        setIsOpen(false);
      }
    }
  };

  const sizeClasses =
    size === 'sm'
      ? 'px-3 py-1.5 text-[11px] min-h-[32px]'
      : 'px-3.5 py-2.5 text-xs min-h-[40px]';

  return (
    <div ref={containerRef} className={`relative w-full font-ui ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel || placeholder}
        className={`w-full flex items-center justify-between gap-2 bg-[#FFFDF8] border transition-colors text-left focus:outline-none ${
          isOpen ? 'border-[#B08D57]' : 'border-[#E9E1D4] hover:border-[#B08D57]/70'
        } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${sizeClasses} ${buttonClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate text-[#102A43]">
          {selectedOption?.icon && <span className="shrink-0 flex items-center">{selectedOption.icon}</span>}
          <span className={`truncate ${selectedOption ? 'font-medium' : 'text-[#6B7280]'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#8A6A3D] shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={ariaLabel || placeholder}
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 max-h-64 overflow-y-auto bg-[#FFFDF8] border border-[#E9E1D4] shadow-[0_18px_40px_-16px_rgba(11,33,53,0.22)] py-1"
        >
          {normalizedOptions.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2 text-left transition-colors ${
                  isSelected
                    ? 'bg-[#F7F3EA] text-[#102A43] font-semibold'
                    : isHighlighted
                      ? 'bg-[#FAF8F5] text-[#102A43]'
                      : 'text-[#3E4852]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {opt.icon && <span className="shrink-0 flex items-center">{opt.icon}</span>}
                  <span className="min-w-0">
                    <span className="block text-xs truncate">{opt.label}</span>
                    {opt.description && (
                      <span className="block text-[10px] text-[#6B7280] font-normal truncate">
                        {opt.description}
                      </span>
                    )}
                  </span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#B08D57] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminSelect;
