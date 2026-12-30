import type { FormEvent } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import './SearchBar.css';

export type SearchBarVariant = 'compact' | 'hero';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  variant?: SearchBarVariant;
  submitLabel?: string;
  className?: string;
}

/**
 * Reusable search input supporting both compact header bars and prominent hero search boxes.
 */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search restaurants or dishes...',
  ariaLabel = 'Search restaurants or dishes',
  variant = 'compact',
  submitLabel = 'Find Food',
  className = '',
}: SearchBarProps) {
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(value.trim());
  };

  const handleClear = () => {
    onChange('');
  };

  return (
    <form
      className={`search-bar search-bar--${variant} ${className}`.trim()}
      onSubmit={handleFormSubmit}
      role="search"
    >
      <Search
        size={variant === 'hero' ? 20 : 17}
        className="search-bar__icon"
        aria-hidden="true"
      />
      <input
        type="text"
        className="search-bar__input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value.length > 0 && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={handleClear}
          aria-label="Clear search"
        >
          <X size={15} />
        </button>
      )}
      {variant === 'hero' && (
        <button type="submit" className="btn btn-primary search-bar__submit">
          {submitLabel}
          <ArrowRight size={17} />
        </button>
      )}
    </form>
  );
}
