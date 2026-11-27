import { useState } from "react";
import { Link } from "react-router-dom";
import storeConfig from "../config/storeConfig";
import usePageTitle from "../hooks/usePageTitle";
import useFetch from "../hooks/useFetch";
import { fetchCategories, fetchProducts } from "../services/productService";
import WhatsAppButton from "../components/WhatsAppButton";
import SectionHeading from "../components/SectionHeading";
import CategoryCard from "../components/CategoryCard";
import ProductGrid from "../components/ProductGrid";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";

export default function Home() {
  const { description, hero, trustPoints } = storeConfig;
  usePageTitle();
  const [imageFailed, setImageFailed] = useState(false);

  const categories = useFetch(fetchCategories);
  const featured = useFetch(() => fetchProducts({ featured: true, limit: 4 }));

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary text-background">
        {hero.image && !imageFailed && (
          // On phones the photo sits behind the text under a dark layer.
          // On larger screens it fills the right side and fades into the dark background.
          <div className="absolute inset-y-0 right-0 w-full md:w-[58%]">
            <img
              src={hero.image}
              alt=""
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover object-[50%_20%]"
            />
            <div className="absolute inset-0 bg-primary/80 md:bg-transparent md:bg-gradient-to-r md:from-primary md:via-primary/25 md:to-transparent" />
          </div>
        )}

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
          <h1 className="max-w-2xl font-display text-4xl font-medium leading-[1.1] sm:text-5xl lg:text-6xl">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-background/80 sm:text-lg">
            {description}
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center rounded-full border border-background/40 px-8 py-4 text-base font-medium text-background transition-colors hover:bg-background hover:text-primary"
            >
              Shop the collection
            </Link>
            <WhatsAppButton size="lg" />
          </div>

          <ul className="mt-14 grid gap-4 border-t border-background/15 pt-8 sm:grid-cols-3">
            {trustPoints.map((point) => (
              <li key={point} className="flex items-center gap-3 text-sm text-background/80">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-primary/[0.04]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <SectionHeading
            title="Shop by category"
            subtitle="Browse the collection by what you are looking for."
          />
          {categories.loading && <Loader variant="categories" />}
          {categories.error && (
            <ErrorMessage message={categories.error} onRetry={categories.retry} />
          )}
          {categories.data && (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {categories.data.map((category, index) => (
                <CategoryCard key={category._id} category={category} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured products (hidden if there are none) */}
      {(featured.loading || featured.error || featured.data?.products.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <SectionHeading title="Featured pieces" linkTo="/shop" linkLabel="View all" />
          {featured.loading && <Loader count={4} />}
          {featured.error && (
            <ErrorMessage message={featured.error} onRetry={featured.retry} />
          )}
          {featured.data && <ProductGrid products={featured.data.products} />}
        </section>
      )}

      {/* WhatsApp call to action */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl border border-primary/15 px-6 py-12 text-center sm:py-16">
          <h2 className="font-display text-3xl font-medium text-primary sm:text-4xl">
            Prefer to order personally?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-foreground/70">
            Message us on WhatsApp and we will help you choose the right piece.
          </p>
          <WhatsAppButton size="lg" pulse={false} className="mt-8" />
        </div>
      </section>
    </>
  );
}
