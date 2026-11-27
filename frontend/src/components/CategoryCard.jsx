import { Link } from "react-router-dom";
import storeConfig from "../config/storeConfig";
import optimizeImage from "../utils/imageUrl";
import { BagIcon } from "./Logo";

// A tall photo card for "Shop by category".
// Photo order: the category's own photo, then a product photo, then a coloured design.
export default function CategoryCard({ category, index = 0 }) {
  const count = category.productCount || 0;
  const palette = storeConfig.categoryColors;
  const [from, to] = palette[index % palette.length];
  const gradient = `linear-gradient(145deg, ${from}, ${to})`;
  const image = category.image?.url || category.coverImage;

  return (
    <Link
      to={`/shop?category=${category.slug}`}
      aria-label={`${category.name}, ${count} ${count === 1 ? "piece" : "pieces"}`}
      style={{ backgroundImage: gradient }}
      className="group relative block aspect-[4/5] overflow-hidden rounded-2xl shadow-lg shadow-primary/25 ring-1 ring-primary/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-primary/35 motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:aspect-[4/3]"
    >
      {image ? (
        <>
          <img
            src={optimizeImage(image, 700)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          {/* The category's colour over the photo, so every card keeps its own colour */}
          <div
            aria-hidden="true"
            style={{ backgroundImage: gradient }}
            className="absolute inset-0 opacity-50 mix-blend-multiply"
          />
        </>
      ) : (
        <>
          <BagIcon className="absolute -right-8 -top-8 h-44 w-44 text-white/10 transition-transform duration-700 group-hover:rotate-6 motion-reduce:transition-none" />
          <span aria-hidden="true" className="absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
        </>
      )}

      {/* Dark fade at the bottom keeps the name easy to read */}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-6">
        <div className="min-w-0">
          <h3 className="font-display text-xl font-medium leading-tight text-white sm:text-2xl lg:text-3xl">
            {category.name}
          </h3>
          <p className="mt-1.5 text-sm text-white/80">
            {count} {count === 1 ? "piece" : "pieces"}
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur transition-colors duration-300 group-hover:bg-accent group-hover:text-primary group-hover:ring-accent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
