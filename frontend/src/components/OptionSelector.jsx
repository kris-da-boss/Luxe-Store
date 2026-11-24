// A row of choices (length, colour, texture). options: [{ value, hint? }]
export default function OptionSelector({ label, options, value, onChange }) {
  if (!options || options.length === 0) return null;

  return (
    <div>
      <p className="text-sm font-medium text-primary">
        {label}: <span className="font-normal text-foreground/70">{value}</span>
      </p>
      <div role="radiogroup" aria-label={label} className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={`min-h-[44px] rounded-xl border px-4 py-2 text-left text-sm transition-colors ${
                selected
                  ? "border-primary bg-primary text-background"
                  : "border-primary/20 text-foreground hover:border-primary"
              }`}
            >
              <span className="block">{option.value}</span>
              {option.hint && (
                <span className={`block text-xs ${selected ? "text-background/70" : "text-foreground/60"}`}>
                  {option.hint}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
