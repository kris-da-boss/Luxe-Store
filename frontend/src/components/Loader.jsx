import { gridClass } from "./ProductGrid";

// Grey placeholder shapes shown while data loads
export default function Loader({ variant = "products", count }) {
  if (variant === "categories") {
    return (
      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 lg:gap-6" aria-busy="true" aria-label="Loading">
        {Array.from({ length: count || 6 }).map((_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-primary/10 motion-reduce:animate-none lg:aspect-[4/3]" />
        ))}
      </div>
    );
  }

  return (
    <div className={gridClass} aria-busy="true" aria-label="Loading">
      {Array.from({ length: count || 8 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-primary/10 motion-reduce:animate-none" />
          <div className="mt-4 h-3 w-1/3 animate-pulse rounded bg-primary/10 motion-reduce:animate-none" />
          <div className="mt-2 h-5 w-3/4 animate-pulse rounded bg-primary/10 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}
