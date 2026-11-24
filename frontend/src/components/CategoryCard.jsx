import { Link } from "react-router-dom";

export default function CategoryCard({ category }) {
  const count = category.productCount || 0;

  return (
    <Link
      to={`/shop?category=${category.slug}`}
      className="group flex min-h-[8.5rem] flex-col justify-between rounded-2xl border border-primary/15 p-5 transition-colors hover:border-primary hover:bg-primary sm:p-6"
    >
      <h3 className="font-display text-xl font-medium text-primary group-hover:text-background sm:text-2xl">
        {category.name}
      </h3>
      <p className="mt-3 text-sm text-foreground/60 group-hover:text-background/70">
        {count} {count === 1 ? "piece" : "pieces"}
      </p>
    </Link>
  );
}
