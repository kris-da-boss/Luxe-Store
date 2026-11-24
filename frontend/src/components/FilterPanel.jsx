// A tappable pill used for categories and price ranges
function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[44px] rounded-full border px-4 py-2 text-sm transition-colors ${
        active
          ? "border-primary bg-primary text-background"
          : "border-primary/20 text-foreground hover:border-primary"
      }`}
    >
      {children}
    </button>
  );
}

export default function FilterPanel({ categories, filters, priceRanges, onChange, onClear, activeCount }) {
  const isRangeActive = (range) =>
    String(range.min ?? "") === filters.minPrice &&
    String(range.max ?? "") === filters.maxPrice;

  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-medium text-primary">Category</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Chip active={!filters.category} onClick={() => onChange({ category: "" })}>
            All
          </Chip>
          {categories?.map((category) => (
            <Chip
              key={category._id}
              active={filters.category === category.slug}
              onClick={() => onChange({ category: category.slug })}
            >
              {category.name}
            </Chip>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-medium text-primary">Price</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {priceRanges.map((range) => (
            <Chip
              key={range.label}
              active={isRangeActive(range)}
              onClick={() =>
                isRangeActive(range)
                  ? onChange({ minPrice: "", maxPrice: "" })
                  : onChange({ minPrice: range.min ?? "", maxPrice: range.max ?? "" })
              }
            >
              {range.label}
            </Chip>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-medium text-primary">Availability</h2>
        <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3 text-foreground/80">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(event) => onChange({ inStock: event.target.checked })}
            className="h-5 w-5 accent-primary"
          />
          In stock only
        </label>
      </section>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="text-sm font-medium text-primary underline decoration-accent decoration-2 underline-offset-4"
        >
          Clear filters ({activeCount})
        </button>
      )}
    </div>
  );
}
