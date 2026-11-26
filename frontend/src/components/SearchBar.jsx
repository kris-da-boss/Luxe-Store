import { useEffect, useRef, useState } from "react";

// Searches automatically a moment after the customer stops typing
export default function SearchBar({
  value,
  onSearch,
  placeholder = "Search wigs, bundles, closures...",
  label = "Search products",
}) {
  const [text, setText] = useState(value);
  const timer = useRef(null);

  // Keep the box in step when filters are cleared elsewhere
  useEffect(() => {
    setText(value);
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (event) => {
    const next = event.target.value;
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(next.trim()), 400);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    clearTimeout(timer.current);
    onSearch(text.trim());
    event.currentTarget.querySelector("input").blur(); // closes the phone keyboard
  };

  const handleClear = () => {
    clearTimeout(timer.current);
    setText("");
    onSearch("");
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/50"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={text}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label={label}
        className="h-12 w-full rounded-full border border-primary/20 bg-background pl-12 pr-11 text-base text-foreground placeholder:text-foreground/40 focus:border-primary"
      />
      {text && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-foreground/60 hover:text-primary"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </form>
  );
}
