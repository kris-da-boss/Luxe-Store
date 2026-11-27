import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import storeConfig from "../config/storeConfig";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import { fetchCategories, fetchProducts } from "../services/productService";
import getErrorMessage from "../utils/errorMessage";
import ProductGrid from "../components/ProductGrid";
import SearchBar from "../components/SearchBar";
import FilterPanel from "../components/FilterPanel";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];

// The page address holds the filters, e.g. /shop?category=wigs&q=wave
const readFilters = (params) => ({
  q: params.get("q") || "",
  category: params.get("category") || "",
  minPrice: params.get("minPrice") || "",
  maxPrice: params.get("maxPrice") || "",
  sort: params.get("sort") || "newest",
  inStock: params.get("inStock") === "true",
});

const toApiParams = (filters, page) => ({
  search: filters.q || undefined,
  category: filters.category || undefined,
  minPrice: filters.minPrice || undefined,
  maxPrice: filters.maxPrice || undefined,
  sort: filters.sort,
  inStock: filters.inStock ? "true" : undefined,
  page,
  limit: PAGE_SIZE,
});

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryKey = searchParams.toString();
  const filters = readFilters(searchParams);

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 0, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const categories = useFetch(fetchCategories);
  const category = categories.data?.find((item) => item.slug === filters.category);
  usePageTitle(category ? category.name : "The collection", category?.description);

  const activeCount =
    (filters.category ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (filters.inStock ? 1 : 0);

  // Change one or more filters in the address bar
  const updateFilters = (patch, { replace = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined || value === false) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next, { replace });
  };

  // Load the first page whenever the filters change (or "Try again" is pressed)
  useEffect(() => {
    let cancelled = false;
    const current = readFilters(new URLSearchParams(queryKey));

    setLoading(true);
    setError(null);
    setMoreError(null);

    fetchProducts(toApiParams(current, 1))
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products);
        setMeta({ page: data.page, pages: data.pages, total: data.total });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setProducts([]);
        setError(getErrorMessage(err));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey, attempt]);

  const loadMore = async () => {
    setLoadingMore(true);
    setMoreError(null);
    try {
      const data = await fetchProducts(toApiParams(filters, meta.page + 1));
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
      <header className="mb-8">
        <h1 className="font-display text-4xl font-medium text-primary sm:text-5xl">
          {category ? category.name : "The collection"}
        </h1>
        {category?.description && (
          <p className="mt-3 max-w-xl text-foreground/70">{category.description}</p>
        )}
      </header>

      {/* Search, filters button and sorting */}
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-auto sm:flex-1">
          <SearchBar
            value={filters.q}
            onSearch={(q) => updateFilters({ q }, { replace: true })}
          />
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          className="inline-flex h-12 items-center gap-2 rounded-full border border-primary/20 px-5 text-sm font-medium text-primary lg:hidden"
        >
          Filters
          {activeCount > 0 && (
            <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1.5 text-xs text-background">
              {activeCount}
            </span>
          )}
        </button>

        <label className="ml-auto flex items-center gap-2 text-sm text-foreground/70">
          <span className="sr-only sm:not-sr-only">Sort</span>
          <select
            value={filters.sort}
            onChange={(event) =>
              updateFilters({ sort: event.target.value === "newest" ? "" : event.target.value })
            }
            className="h-12 rounded-full border border-primary/20 bg-background px-4 text-sm text-foreground"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="lg:grid lg:grid-cols-[16rem_1fr] lg:gap-12">
        <aside className={`${filtersOpen ? "block" : "hidden"} mb-10 lg:mb-0 lg:block`}>
          <FilterPanel
            categories={categories.data}
            filters={filters}
            priceRanges={storeConfig.priceRanges}
            activeCount={activeCount}
            onChange={updateFilters}
            onClear={() =>
              updateFilters({ category: "", minPrice: "", maxPrice: "", inStock: "" })
            }
          />
        </aside>

        <div>
          {!error && !loading && (
            <p className="mb-6 text-sm text-foreground/60">
              {meta.total} {meta.total === 1 ? "piece" : "pieces"}
              {filters.q && <> for &ldquo;{filters.q}&rdquo;</>}
            </p>
          )}

          {error && <ErrorMessage message={error} onRetry={() => setAttempt((n) => n + 1)} />}

          {!error && loading && products.length === 0 && <Loader />}

          {!error && !loading && products.length === 0 && (
            <div className="rounded-2xl border border-primary/15 px-6 py-14 text-center">
              <p className="font-display text-xl text-primary">No matches found</p>
              <p className="mt-2 text-foreground/70">
                Try a different search, or remove some filters.
              </p>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-background"
              >
                Clear search and filters
              </button>
            </div>
          )}

          {!error && products.length > 0 && (
            <div className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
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
                    disabled={loadingMore || loading}
                    className="inline-flex items-center justify-center rounded-full border border-primary px-8 py-3.5 font-medium text-primary transition-colors hover:bg-primary hover:text-background disabled:opacity-60"
                  >
                    {loadingMore ? "Loading..." : "Load more"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
