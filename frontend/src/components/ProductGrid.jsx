import ProductCard from "./ProductCard";

// Two columns on phones, up to four on large screens
export const gridClass =
  "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4";

export default function ProductGrid({ products }) {
  return (
    <div className={gridClass}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
