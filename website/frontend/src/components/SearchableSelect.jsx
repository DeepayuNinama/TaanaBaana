import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export default function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder = 'Select...',
  disabled = false,
  allowCustom = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value || '');
  const wrapperRef = useRef(null);

  useEffect(() => {
    setQuery(value || '');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        if (!allowCustom && !options.includes(query)) {
          setQuery(value || '');
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [allowCustom, options, query, value]);

  const filtered = options.filter((opt) =>
    opt.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleSelect = (option) => {
    setQuery(option);
    onChange(option);
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <input
          type="text"
          disabled={disabled}
          value={query}
          placeholder={placeholder}
          onFocus={() => !disabled && setOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setOpen(true);
            if (allowCustom) {
              onChange(val);
            } else if (val === '') {
              onChange('');
            }
          }}
          className="w-full px-4 py-3 pr-10 bg-tb-light/40 border border-tb-brown/50 text-sm text-tb-dark focus:outline-none focus:border-tb-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          className="absolute inset-y-0 right-0 px-3 flex items-center text-tb-dark/60 hover:text-tb-dark disabled:opacity-40"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {open && !disabled && (
        <ul className="absolute z-30 mt-1 w-full max-h-56 overflow-y-auto bg-tb-white border border-tb-brown/60 shadow-smooth-hover divide-y divide-tb-brown/15">
          {filtered.length > 0 ? (
            filtered.map((opt) => (
              <li key={opt}>
                <button
                  type="button"
                  onClick={() => handleSelect(opt)}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                    opt === value
                      ? 'bg-tb-dark text-tb-white font-medium'
                      : 'text-tb-dark hover:bg-tb-light'
                  }`}
                >
                  {opt}
                </button>
              </li>
            ))
          ) : allowCustom && query.trim() ? (
            <li>
              <button
                type="button"
                onClick={() => handleSelect(query.trim())}
                className="w-full text-left px-4 py-2.5 text-sm text-tb-orange hover:bg-tb-light"
              >
                Use "{query.trim()}"
              </button>
            </li>
          ) : (
            <li className="px-4 py-3 text-xs text-tb-dark/60">No matching results</li>
          )}
        </ul>
      )}
    </div>
  );
}