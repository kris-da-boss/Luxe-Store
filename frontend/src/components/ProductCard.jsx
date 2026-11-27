import { Link } from "react-router-dom";
import formatPrice from "../utils/formatPrice";
import optimizeImage from "../utils/imageUrl";
import { BagIcon } from "./Logo";

// Product photos come in Phase 7. Until then a soft placeholder is shown.
export default function ProductCard({ product }) {
  const image = product.images?.[0]?.url;

  return (
    <Link to={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-primary/[0.06]">
        {image ? (
          <img
            src={optimizeImage(image, 600)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <BagIcon className="h-10 w-10 text-accent/60" />
          </div>
        )}
        {!product.inStock && (
          <span className="absolute left-3 top-3 rounded-full bg-background px-3 py-1 text-xs font-medium text-primary">
            Sold out
          </span>
        )}
      </div>

      <div className="mt-4">
        {product.category?.name && (
          <p className="text-sm text-foreground/60">{product.category.name}</p>
        )}
        <h3 className="mt-1 font-display text-lg font-medium leading-snug text-primary">
          {product.name}
        </h3>
        <p
          className={`mt-1.5 font-medium ${
            product.inStock ? "text-primary" : "text-foreground/50"
          }`}
        >
          From {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  );
}
