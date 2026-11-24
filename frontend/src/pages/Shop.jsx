import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { fetchCategories, fetchProducts } from "../services/productService";
import getErrorMessage from "../utils/errorMessage";
import ProductGrid from "../components/ProductGrid";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";

const PAGE_SIZE = 12;

export default function Shop() {
  const [searchParams] = useSearchParams();
  const categorySlug = searchParams.get("category") || "";

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 0, pages: 0, total: 0 });
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(null);

  // Used only to show the category's name and description in the heading
  const categories = useFetch(fetchCategories);
  const category = categories.data?.find((item) => item.slug === categorySlug);

  // Load the first page whenever the category changes (or "Try again" is pressed)
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setError(null);
    setMoreError(null);
    setProducts([]);

    fetchProducts({ category: categorySlug || undefined, page: 1, limit: PAGE_SIZE })
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products);
        setMeta({ page: data.page, pages: data.pages, total: data.total });
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err));
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [categorySlug, attempt]);

  const loadMore = async () => {
    setLoadingMore(true);
    setMoreError(null);
    try {
      const data = await fetchProducts({
        category: categorySlug || undefined,
        page: meta.page + 1,
        limit: PAGE_SIZE,
      });
      setProducts((current) => [...current, ...data.products]);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
    } catch (err) {
      setMoreError(getErrorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header className="mb-10">
        <h1 className="font-display text-4xl font-medium text-primary sm:text-5xl">
          {category ? category.name : "The collection"}
        </h1>
        {category?.description && (
          <p className="mt-3 max-w-xl text-foreground/70">{category.description}</p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-foreground/60">
          {status === "ready" && (
            <span>
              {meta.total} {meta.total === 1 ? "piece" : "pieces"}
            </span>
          )}
          {categorySlug && (
            <Link
              to="/shop"
              className="font-medium text-primary underline decoration-accent decoration-2 underline-offset-4"
            >
              View all products
            </Link>
          )}
        </div>
      </header>

      {status === "loading" && <Loader />}

      {status === "error" && (
        <ErrorMessage message={error} onRetry={() => setAttempt((n) => n + 1)} />
      )}

      {status === "ready" && products.length === 0 && (
        <div className="rounded-2xl border border-primary/15 px-6 py-14 text-center">
          <p className="font-display text-xl text-primary">Nothing here yet</p>
          <p className="mt-2 text-foreground/70">
            We are adding new pieces regularly. Please check back soon.
          </p>
          {categorySlug && (
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-background"
            >
              View all products
            </Link>
          )}
        </div>
      )}

      {status === "ready" && products.length > 0 && (
        <>
          <ProductGrid products={products} />

          {moreError && (
            <div className="mt-8">
              <ErrorMessage message={moreError} onRetry={loadMore} />
            </div>
          )}

          {meta.page < meta.pages && !moreError && (
            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center justify-center rounded-full border border-primary px-8 py-3.5 font-medium text-primary transition-colors hover:bg-primary hover:text-background disabled:opacity-60"
              >
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
